FROM node:20-alpine
WORKDIR /app
COPY hackathon-ssafy/package*.json ./
RUN npm ci
COPY hackathon-ssafy/ .
ARG NEXT_PUBLIC_API_URL=
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
RUN npm run build
EXPOSE 3000
ENV NODE_ENV=production
CMD ["npm", "start"]
