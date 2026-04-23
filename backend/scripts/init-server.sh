#!/usr/bin/env bash
# 배포 서버(Ubuntu 22.04) 초기 설정 스크립트
# 사용법: sudo bash init-server.sh
set -euo pipefail

echo "=== [1/6] 시스템 패키지 업데이트 ==="
apt-get update -y && apt-get upgrade -y

echo "=== [2/6] 필수 패키지 설치 ==="
apt-get install -y --no-install-recommends \
    ca-certificates curl gnupg lsb-release \
    ufw fail2ban unattended-upgrades

echo "=== [3/6] Docker 설치 ==="
install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg \
    | gpg --dearmor -o /etc/apt/keyrings/docker.gpg
chmod a+r /etc/apt/keyrings/docker.gpg

echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] \
https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" \
    | tee /etc/apt/sources.list.d/docker.list > /dev/null

apt-get update -y
apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

# ubuntu 사용자를 docker 그룹에 추가
usermod -aG docker ubuntu

echo "=== [4/6] 방화벽 설정(UFW) ==="
ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable

echo "=== [5/6] 프로젝트 디렉토리 준비 ==="
mkdir -p /home/ubuntu/hackathon
chown ubuntu:ubuntu /home/ubuntu/hackathon

echo "=== [6/6] 자동 보안 업데이트 활성화 ==="
dpkg-reconfigure --priority=low unattended-upgrades

echo ""
echo "✅ 서버 초기 설정 완료!"
echo "   1) /home/ubuntu/hackathon 에 코드 클론"
echo "   2) .env 파일 설정"
echo "   3) docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d"
