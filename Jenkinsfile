pipeline {
    agent any

    tools {
        maven 'M2_HOME'
        nodejs 'NodeJS'

    }

    environment {
        SPRING_DATASOURCE_URL =
            'jdbc:mysql://127.0.0.1:3307/test_db?createDatabaseIfNotExist=true'
    }

    stages {

        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Clean') {
            steps {
                sh 'mvn -B -f backend/pom.xml clean'
            }
        }

        stage('Compile') {
            steps {
                sh 'mvn -B -f backend/pom.xml compile'
            }
        }

        stage('Start MySQL') {
            steps {
                sh '''
                    docker rm -f ci-mysql || true

                    docker run -d \
                      --name ci-mysql \
                      -e MYSQL_ROOT_PASSWORD=root \
                      -e MYSQL_DATABASE=test_db \
                      -p 3307:3306 \
                      mysql:8.0

                    for i in $(seq 1 60); do
                        if docker exec ci-mysql \
                          mysqladmin ping -h 127.0.0.1 \
                          -uroot -proot --silent; then
                            echo "MySQL is ready!"
                            exit 0
                        fi
                        sleep 2
                    done

                    docker logs ci-mysql
                    exit 1
                '''
            }
        }

        stage('Unit Tests') {
            steps {
                sh 'mvn -B -f backend/pom.xml test'
            }
            post {
                always {
                    junit allowEmptyResults: true,
                          testResults: 'backend/target/surefire-reports/*.xml'
                }
            }
        }

        stage('JaCoCo Report') {
            steps {
                sh 'mvn -B -f backend/pom.xml jacoco:report'

                sh 'test -f backend/target/site/jacoco/jacoco.xml'
            }
        }

        stage('SonarQube Analysis') {
            steps {
                withSonarQubeEnv('SonarQube') {
                    sh '''
                     mvn -B -f backend/pom.xml \
                     org.sonarsource.scanner.maven:sonar-maven-plugin:sonar \
                     -Dsonar.projectKey=my-springboot-project \
                     -Dsonar.coverage.jacoco.xmlReportPaths=target/site/jacoco/jacoco.xml
                    '''
                }
            }
        }

        stage('Generate JAR') {
            steps {
                sh 'mvn -B -f backend/pom.xml package -DskipTests'
                archiveArtifacts artifacts: 'backend/target/*.jar', fingerprint: true
            }
        }

        stage('Frontend - Install Dependencies') {
               steps {
                   dir('frontend') {
                       sh 'which node'
                       sh 'node --version'
                       sh 'npm --version'
                       sh 'npm ci'
                                   // Install the coverage provider matching the installed Vitest version
                                   sh '''
                                       VITEST_VERSION=$(node -p "require('./node_modules/vitest/package.json').version")

                                       echo "Installed Vitest version: $VITEST_VERSION"

                                       npm install --no-save --no-package-lock \
                                           "@vitest/coverage-v8@$VITEST_VERSION"

                                       npm ls vitest @vitest/coverage-v8
                                   '''


                   }
               }
           }

        stage('Frontend - Unit Tests') {
               steps {
                   dir('frontend') {
                          sh '''
                              npm test -- --watch=false \
                                  --coverage \
                                  --coverage-reporters=lcov \
                                  --coverage-reporters=text

                              echo "Searching for LCOV report..."

                              find coverage -type f -name "lcov.info" -print

                              find coverage -type f -name "lcov.info" -print -quit | grep -q .
                          '''
                   }
               }
           }

        stage('Archive Frontend Coverage') {
            steps {
                archiveArtifacts artifacts: 'frontend/coverage/**',
                                 fingerprint: true
            }
        }

        stage('Frontend - SonarQube Analysis') {
              steps {
                script {
                    def scannerHome = tool 'SonarScanner'

                    withSonarQubeEnv('SonarQube') {
                        dir('frontend') {
                        sh "${scannerHome}/bin/sonar-scanner"
                        }
                    }
                }
            }
        }

        stage('Frontend - Build') {
               steps {
                   dir('frontend') {
                       sh 'npm run build'
                   }
               }
           }

        stage('Archive Frontend') {
               steps {
                   archiveArtifacts artifacts: 'frontend/dist/**',
                                    fingerprint: true
               }
           }
    }

    post {
        always {
            sh 'docker rm -f ci-mysql || true'
        }
    }
}