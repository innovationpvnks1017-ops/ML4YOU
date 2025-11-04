# Use official Node.js LTS image
FROM node:18-alpine

# Create app directory
WORKDIR /usr/src/app

# Install python and dependencies for backend python scripts
RUN apk add --no-cache python3 py3-pip build-base

# Copy backend python requirements and install
COPY backend/python/requirements.txt ./backend/python/
RUN pip3 install --no-cache-dir -r ./backend/python/requirements.txt

# Copy package.json and package-lock.json
COPY package.json package-lock.json* ./

# Install backend dependencies
RUN npm install --production

# Copy backend and root files
COPY . .

# Create uploads directory and set permissions
RUN mkdir -p ./uploads/datasets
RUN chmod -R 777 ./uploads

ENV NODE_ENV=production

EXPOSE 5000

CMD ["node", "server.js"]
