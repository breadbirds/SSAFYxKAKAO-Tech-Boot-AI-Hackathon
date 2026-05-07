pipeline {
    agent any

    options {
        timeout(time: 20, unit: 'MINUTES')
        disableConcurrentBuilds()
        buildDiscarder(logRotator(numToKeepStr: '10'))
    }

    stages {
        stage('Deploy FE') {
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
                        docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build --no-deps fe
                        docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build api
                        docker compose -f docker-compose.yml -f docker-compose.prod.yml restart nginx
                    '''
                }
            }
        }
    }

    post {
        success {
            echo "FE Build ${BUILD_NUMBER} succeeded."
        }
        failure {
            echo "FE Build ${BUILD_NUMBER} failed."
        }
    }
}
