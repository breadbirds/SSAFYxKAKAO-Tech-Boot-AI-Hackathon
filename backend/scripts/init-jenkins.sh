#!/usr/bin/env bash
# Jenkins 서버 초기 설정 스크립트
# 사용법: sudo bash init-jenkins.sh
set -euo pipefail

echo "=== [1/5] 시스템 업데이트 ==="
apt-get update -y && apt-get upgrade -y

echo "=== [2/5] Java 설치 ==="
apt-get install -y --no-install-recommends fontconfig openjdk-21-jre-headless

echo "=== [3/5] Jenkins 설치 ==="
curl -fsSL https://pkg.jenkins.io/debian-stable/jenkins.io-2023.key \
    | gpg --dearmor -o /usr/share/keyrings/jenkins-keyring.gpg
echo "deb [signed-by=/usr/share/keyrings/jenkins-keyring.gpg] \
https://pkg.jenkins.io/debian-stable binary/" \
    | tee /etc/apt/sources.list.d/jenkins.list > /dev/null

apt-get update -y
apt-get install -y jenkins

systemctl enable jenkins
systemctl start jenkins

echo "=== [4/5] Docker 설치 (Jenkins가 빌드에서 사용) ==="
install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg \
    | gpg --dearmor -o /etc/apt/keyrings/docker.gpg
chmod a+r /etc/apt/keyrings/docker.gpg

echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] \
https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" \
    | tee /etc/apt/sources.list.d/docker.list > /dev/null

apt-get update -y
apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

# Jenkins 사용자를 docker 그룹에 추가 (sudo 없이 docker 명령 실행)
usermod -aG docker jenkins

# Python 설치 (pytest 실행용)
apt-get install -y python3 python3-pip python3-venv

echo "=== [5/5] 방화벽 설정 ==="
apt-get install -y ufw
ufw allow OpenSSH
ufw allow 8080/tcp   # Jenkins 웹 UI
ufw --force enable

echo ""
echo "✅ Jenkins 초기 설정 완료!"
echo ""
echo "📋 다음 단계:"
echo "   1) http://<JENKINS_IP>:8080 접속"
echo "   2) 초기 비밀번호: $(cat /var/lib/jenkins/secrets/initialAdminPassword 2>/dev/null || echo '(Jenkins가 완전히 시작된 후 확인)')"
echo "   3) 권장 플러그인 설치 후 관리자 계정 생성"
echo "   4) Credentials 등록:"
echo "      - deploy-host   : 배포 서버 IP (Secret text)"
echo "      - deploy-ssh-key: 배포 서버 SSH 개인키 (SSH Username with private key)"
echo "   5) Pipeline 잡 생성 후 GitHub/GitLab webhook 연결"
