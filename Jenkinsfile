pipeline {
    agent any

    options {
        timeout(time: 20, unit: 'MINUTES')
        disableConcurrentBuilds()
        buildDiscarder(logRotator(numToKeepStr: '10'))
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Test') {
            steps {
                dir('be') {
                    sh '''
                        python3 -m pip install --quiet -r requirements.txt
                        python3 -m pytest tests/ -q --tb=short
                    '''
                }
            }
            post {
                always {
                    junit allowEmptyResults: true, testResults: 'be/test-results/*.xml'
                }
            }
        }

        stage('Deploy') {
            when { branch 'master' }
            steps {
                dir('/home/ubuntu/hackathon') {
                    sh '''
                        git pull origin master
                        docker compose up -d --build
                    '''
                }
            }
        }
    }

    post {
        success {
            echo "Build ${BUILD_NUMBER} succeeded."
        }
        failure {
            echo "Build ${BUILD_NUMBER} failed."
        }
    }
}
