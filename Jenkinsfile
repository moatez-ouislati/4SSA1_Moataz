pipeline {
    agent any

    tools {
        jdk 'JAVA_HOME'
        maven 'M2_HOME'
    }

    stages {
        stage('Checkout') {
            steps {
                git branch: 'main',
                    credentialsId: 'github-credentials',
                    url: 'https://github.com/moatez-ouislati/4SSA1_Moataz.git'
            }
        }
        stage('Check MySQL') {
            steps {
                sh 'mysql -h 127.0.0.1 -u root -proot -e "SELECT 1;"'
            }
        }
        stage('Clean') {
            steps { dir('backend') { sh 'mvn clean' } }
        }
        stage('Compile') {
            steps { dir('backend') { sh 'mvn compile' } }
        }
        stage('Test') {
            steps { dir('backend') { sh 'mvn test' } }
        }
        stage('Package') {
            steps { dir('backend') { sh 'mvn package' } }
        }
    }
}