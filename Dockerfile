# ––– Multistage build fra Docker Docs ––– #
# ––– Build Stadiet ––– #
# -- der bliver brugt Node fordi det er det vores Projekt er bygget op med
FROM node:24-alpine AS build
LABEL authors="katja"
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm install
COPY . .
RUN npm run build
# ––– Runtime Stadiet ––– #
# Køre resultat helt nyt og rent
FROM node:24-alpine AS runtime
LABEL org.opencontainers.image.source=https://github.com/katelijacobsen/swat-plus
LABEL org.opencontainers.image.description="SWAT plus backend with NestJS"
# -- Miljøvariabel
ENV NODE_ENV=production
# -- Hvor henne?
WORKDIR /app
# -- Der bliver kopieret fra build
COPY --from=build /app/package.json /app/package-lock.json ./
# -- Kør projektet
RUN npm i
COPY --from=build /app/dist ./dist
# -- der bliver tilføjet USER da Node-imaget har allerede indbygget bruger
# den operettede bruger med hjælp fra node-image. Skal hede USER node.
USER node
# -- Port
EXPOSE 3000
# -- Kommandoer, skal være .js ellers looper vores spinner i Docker Desktop
CMD ["node", "dist/main.js"]