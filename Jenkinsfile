// =============================================================================
//  DevOps-AppGestionDesProjets  -  CI pipeline
//  Backend : Spring Boot 4 / Java 17 / Maven / MySQL 8
//  Frontend: Angular 22 / Vitest
//
//  Flow:  Checkout -> Build & Test (backend || frontend) -> SonarQube + Quality Gate
//         -> Docker build (backend || frontend) -> Push to Docker Hub
// =============================================================================

pipeline {
    agent any

    options {
        skipDefaultCheckout(true)                 // we checkout explicitly (see stage)
        disableConcurrentBuilds()                 // fixed MySQL port/name -> one build at a time
        timestamps()
        timeout(time: 45, unit: 'MINUTES')
        buildDiscarder(logRotator(numToKeepStr: '10', artifactNumToKeepStr: '5'))
    }

    // Fallback if the Git webhook is not configured. Remove it once the webhook works.
    triggers {
        pollSCM('H/5 * * * *')
    }

    tools {
        maven  'M2_HOME'
        nodejs 'NodeJS'
    }

    environment {
        // Throw-away MySQL container used only by the backend tests
        MYSQL_CONTAINER             = 'ci-mysql'
        MYSQL_PORT                  = '3307'

        // Spring Boot reads these environment variables instead of application.properties
        SPRING_DATASOURCE_URL       = 'jdbc:mysql://127.0.0.1:3307/test_db?createDatabaseIfNotExist=true'
        SPRING_DATASOURCE_USERNAME  = 'root'
        SPRING_DATASOURCE_PASSWORD  = 'root'

        // Docker Hub: put YOUR Docker Hub username here (the only value to change)
        DOCKERHUB_NAMESPACE         = 'moatezprotn'
        BACKEND_IMAGE               = "${DOCKERHUB_NAMESPACE}/gestion-projets-backend"
        FRONTEND_IMAGE              = "${DOCKERHUB_NAMESPACE}/gestion-projets-frontend"
    }

    stages {

        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Tooling Info') {
            steps {
                sh '''
                    java   -version
                    mvn    -v
                    node   --version
                    npm    --version
                    docker --version
                '''
            }
        }

        // ---------------------------------------------------------------------
        //  Backend and frontend are independent, so they build in parallel.
        // ---------------------------------------------------------------------
        stage('Build & Test') {
            parallel {

                stage('Backend') {
                    stages {

                        stage('Start MySQL') {
                            steps {
                                sh '''
                                    docker rm -f "$MYSQL_CONTAINER" || true

                                    docker run -d \
                                        --name "$MYSQL_CONTAINER" \
                                        -e MYSQL_ROOT_PASSWORD="$SPRING_DATASOURCE_PASSWORD" \
                                        -e MYSQL_DATABASE=test_db \
                                        -p "$MYSQL_PORT":3306 \
                                        mysql:8.0

                                    for i in $(seq 1 60); do
                                        if docker exec "$MYSQL_CONTAINER" \
                                            mysqladmin ping -h 127.0.0.1 \
                                            -uroot -p"$SPRING_DATASOURCE_PASSWORD" --silent; then
                                            echo "MySQL is ready"
                                            exit 0
                                        fi
                                        sleep 2
                                    done

                                    docker logs "$MYSQL_CONTAINER"
                                    exit 1
                                '''
                            }
                        }

                        // clean + compile + unit tests + JaCoCo report + JAR, in one Maven run
                        stage('Maven Verify') {
                            steps {
                                sh 'mvn -B -f backend/pom.xml clean verify'
                                sh 'test -f backend/target/site/jacoco/jacoco.xml'
                            }
                            post {
                                always {
                                    junit allowEmptyResults: true,
                                          testResults: 'backend/target/surefire-reports/*.xml'
                                }
                                success {
                                    archiveArtifacts artifacts: 'backend/target/*.jar',
                                                     fingerprint: true
                                }
                            }
                        }
                    }
                }

                stage('Frontend') {
                    stages {

                        stage('Install') {
                            steps {
                                dir('frontend') {
                                    sh 'npm ci'
                                }
                            }
                        }

                        stage('Unit Tests + Coverage') {
                            steps {
                                dir('frontend') {
                                    sh '''
                                        rm -rf coverage

                                        npm test -- --watch=false \
                                            --coverage \
                                            --coverage-reporters=lcov \
                                            --coverage-reporters=text \
                                            --coverage-exclude='**/*.html'

                                        test -s coverage/frontend/lcov.info
                                    '''
                                }
                            }
                            post {
                                always {
                                    archiveArtifacts artifacts: 'frontend/coverage/**',
                                                     allowEmptyArchive: true
                                }
                            }
                        }

                        stage('Build') {
                            steps {
                                dir('frontend') {
                                    sh 'npm run build'
                                }
                            }
                            post {
                                success {
                                    archiveArtifacts artifacts: 'frontend/dist/**',
                                                     fingerprint: true
                                }
                            }
                        }
                    }
                }
            }
        }

        // ---------------------------------------------------------------------
        //  Static analysis. Run one after the other (not in parallel) so each
        //  waitForQualityGate is bound to the analysis that was just sent.
        //  Needs the SonarQube webhook -> <JENKINS_URL>/sonarqube-webhook/
        // ---------------------------------------------------------------------
        stage('SonarQube - Backend') {
            steps {
                withSonarQubeEnv('SonarQube') {
                    sh '''
                        mvn -B -f backend/pom.xml \
                            org.sonarsource.scanner.maven:sonar-maven-plugin:sonar \
                            -Dsonar.projectKey=my-springboot-project \
                            -Dsonar.coverage.jacoco.xmlReportPaths=target/site/jacoco/jacoco.xml
                    '''
                }
                timeout(time: 5, unit: 'MINUTES') {
                    waitForQualityGate abortPipeline: true
                }
            }
        }

        stage('SonarQube - Frontend') {
            steps {
                script {
                    def scannerHome = tool 'SonarScanner'
                    withSonarQubeEnv('SonarQube') {
                        dir('frontend') {
                            sh "${scannerHome}/bin/sonar-scanner"
                        }
                    }
                }
                timeout(time: 5, unit: 'MINUTES') {
                    waitForQualityGate abortPipeline: true
                }
            }
        }

        // ---------------------------------------------------------------------
        //  Docker images. Only reached when both quality gates passed.
        //  Tags: <build number> (immutable) and latest (moving).
        // ---------------------------------------------------------------------
        stage('Docker Build') {
            parallel {
                stage('Backend Image') {
                    steps {
                        sh '''
                            docker build \
                                -t "$BACKEND_IMAGE:$BUILD_NUMBER" \
                                -t "$BACKEND_IMAGE:latest" \
                                backend
                        '''
                    }
                }
                stage('Frontend Image') {
                    steps {
                        sh '''
                            docker build \
                                -t "$FRONTEND_IMAGE:$BUILD_NUMBER" \
                                -t "$FRONTEND_IMAGE:latest" \
                                frontend
                        '''
                    }
                }
            }
        }

        stage('Docker Push') {
            steps {
                withCredentials([usernamePassword(credentialsId: 'dockerhub-credentials',
                                                  usernameVariable: 'DH_USER',
                                                  passwordVariable: 'DH_PASS')]) {
                    sh '''
                        echo "$DH_PASS" | docker login -u "$DH_USER" --password-stdin

                        docker push "$BACKEND_IMAGE:$BUILD_NUMBER"
                        docker push "$BACKEND_IMAGE:latest"
                        docker push "$FRONTEND_IMAGE:$BUILD_NUMBER"
                        docker push "$FRONTEND_IMAGE:latest"
                    '''
                }
            }
        }
        stage('Deploy to Minikube') {
            steps {
                sh '''
                    rm -rf k8s-rendered && mkdir k8s-rendered
                    for f in k8s/*.yaml; do
                        sed -e "s|image: .*/gestion-projets-backend:.*|image: $BACKEND_IMAGE:$BUILD_NUMBER|" \
                            -e "s|image: .*/gestion-projets-frontend:.*|image: $FRONTEND_IMAGE:$BUILD_NUMBER|" \
                            "$f" > "k8s-rendered/$(basename $f)"
                    done

                    kubectl apply -f k8s-rendered/
                    kubectl -n gestion-projets rollout status deployment/backend  --timeout=300s
                    kubectl -n gestion-projets rollout status deployment/frontend --timeout=120s
                '''
            }
        }
    }

    post {
        always {
            sh 'docker rm -f "$MYSQL_CONTAINER" || true'
            sh 'docker logout || true'
        }
        success {
            echo 'Pipeline finished successfully.'
        }
        failure {
            echo 'Pipeline failed - check the stage marked in red.'
        }
    }
}