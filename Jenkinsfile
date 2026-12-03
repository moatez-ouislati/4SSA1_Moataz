	pipeline {
    agent any

    tools {
        jdk 'JDK'
        maven 'Maven'
    }

    stages {
        stage('Checkout') {
            steps {
                git branch: 'main',
                    credentialsId: 'github-credentials',
                    url: 'https://github.com/moatez-ouislati/4SSA1_Moataz.git'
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