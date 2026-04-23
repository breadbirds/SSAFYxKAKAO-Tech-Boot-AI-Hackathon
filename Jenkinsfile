pipeline {
    agent any

    environment {
        IMAGE_NAME    = "hackathon-api"
        CONTAINER_APP = "hackathon_api"
        DEPLOY_HOST   = credentials('deploy-host')      // 배포 서버 IP/도메인
        SSH_KEY       = credentials('deploy-ssh-key')   // SSH 개인키 Credential ID
    }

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
                dir('backend') {
                    sh '''
                        python -m pip install --quiet -r requirements.txt
                        python -m pytest tests/ -q --tb=short
                    '''
                }
            }
            post {
                always {
                    junit allowEmptyResults: true, testResults: 'backend/test-results/*.xml'
                }
            }
        }

        stage('Build Image') {
            when { branch 'main' }
            steps {
                dir('backend') {
                    sh "docker build -t ${IMAGE_NAME}:${BUILD_NUMBER} -t ${IMAGE_NAME}:latest ."
                }
            }
        }

        stage('Deploy') {
            when { branch 'main' }
            steps {
                sshagent(credentials: ['deploy-ssh-key']) {
                    sh """
                        # 이미지 전송 (레지스트리 없는 경우 docker save/load 방식)
                        docker save ${IMAGE_NAME}:latest | \
                            ssh -o StrictHostKeyChecking=no ubuntu@${DEPLOY_HOST} \
                            'docker load'

                        # 서비스 재시작
                        ssh -o StrictHostKeyChecking=no ubuntu@${DEPLOY_HOST} '
                            cd ~/hackathon &&
                            docker-compose -f docker-compose.yml -f docker-compose.prod.yml \
                                up -d --no-build api
                        '
                    """
                }
            }
        }
    }

    post {
        success {
            echo "Build ${BUILD_NUMBER} deployed successfully."
        }
        failure {
            echo "Build ${BUILD_NUMBER} failed."
        }
    }
}
