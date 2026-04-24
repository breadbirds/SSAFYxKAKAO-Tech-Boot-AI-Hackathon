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
                        python3 -m venv .venv
                        .venv/bin/pip install --quiet -r requirements.txt
                        UPLOAD_DIR=/tmp/uploads .venv/bin/python -m pytest tests/ -q --tb=short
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
            steps {
                sh '''
                    git config --global --add safe.directory /home/ubuntu/hackathon
                    cd /home/ubuntu/hackathon
                    git pull origin BE-dev
                    docker compose up -d --build
                '''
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
