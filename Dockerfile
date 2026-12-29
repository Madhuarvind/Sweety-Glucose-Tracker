FROM node:22-bookworm-slim
WORKDIR /app
COPY package*.json ./
COPY server/package.json server/package.json
COPY client/package.json client/package.json
RUN npm install
COPY server ./server
COPY client ./client
RUN npm run build
EXPOSE 3000
USER node
CMD ["npm", "start"]
