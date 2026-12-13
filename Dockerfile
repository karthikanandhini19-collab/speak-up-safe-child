FROM node:20-alpine
WORKDIR /app
COPY server.js index.html app.js style.css privacy.html manifest.json sw.js icon-192.png icon-512.png ./
ENV PORT=3000
EXPOSE 3000
CMD ["node", "server.js"]
