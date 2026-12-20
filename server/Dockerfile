# The Ternissa game server in a container.
#
# Build:  docker build -t ternissa-server server
# Run:    docker run --rm -p 3000:3000 -v ternissa-data:/app/data ternissa-server
#         (-v keeps the saved players in a Docker volume called ternissa-data)

# Start from the official Node.js 24 image. "alpine" is a very small Linux.
FROM node:24-alpine

WORKDIR /app

# Run in production mode.
ENV NODE_ENV=production

# Install packages first, before copying our code. Docker remembers (caches)
# each step, so when only our code changes, this slow step is skipped.
# --omit=dev leaves out test tools like Vitest; tsx stays because it runs the game.
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Now copy the game code. .dockerignore keeps tests and node_modules out.
COPY src ./src

# The folder for the database file. It belongs to the "node" user, so the
# server may write there. VOLUME means it lives outside the image, so saved
# players are kept when the container is replaced.
RUN mkdir -p /app/data && chown node:node /app/data
VOLUME /app/data
ENV DATABASE_PATH=/app/data/ternissa.db

# Do not run as the all-powerful "root" user. The node image has a normal user.
USER node

# The port the server listens on. Change it with: -e PORT=4000 -p 4000:4000
ENV PORT=3000
EXPOSE 3000

# Which web page may connect. Change it with: -e CLIENT_ORIGIN=http://example.com
ENV CLIENT_ORIGIN=http://localhost:5173

# Start the server. "node --import tsx" lets Node run our TypeScript files.
# We start node directly (not "npm start") so the container stops cleanly.
CMD ["node", "--import", "tsx", "src/index.ts"]
