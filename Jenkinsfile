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

        stage('Deploy') {
            steps {
                withCredentials([usernamePassword(
                    credentialsId: 'GitLab-Access-Token',
                    usernameVariable: 'GIT_USER',
                    passwordVariable: 'GIT_PASS'
                )]) {
                    sh '''
                        git config --global --add safe.directory /home/ubuntu/hackathon
                        cd /home/ubuntu/hackathon
                        git pull https://oauth2:${GIT_PASS}@lab.ssafy.com/ehgud938/hackathon-ssafy.git BE-dev
                        git fetch https://oauth2:${GIT_PASS}@lab.ssafy.com/ehgud938/hackathon-ssafy.git FE-dev
                        git checkout FETCH_HEAD -- fe/hackathon-ssafy/
                        docker compose -f docker-compose.yml -f docker-compose.prod.yml down --remove-orphans || true
                        docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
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
