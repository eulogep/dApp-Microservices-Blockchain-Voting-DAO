FROM node:18-slim
WORKDIR /app
COPY package.json .
RUN npm install
COPY . .
EXPOSE 3003
CMD ["npm", "start"]
