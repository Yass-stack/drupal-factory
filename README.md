# drupal-factory

Monorepo headless : Drupal 10 (CMS) + React/Vite (front) — tout dockerisé.

## Prérequis

- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- Git
- C'est tout. Pas besoin de PHP, Composer ou Node en local.

## Démarrage rapide (1ère fois)

```bash
git clone https://github.com/Yass-stack/drupal-factory
cd drupal-factory
cp .env.example .env   # éditer les mots de passe
make install           # installe Drupal via Docker
```

Puis ouvrir http://localhost:8080 et suivre l'assistant d'installation Drupal.

## Workflow quotidien

```bash
make up      # démarrer
make down    # arrêter
make logs    # voir les logs
make cr      # vider le cache Drupal
```

## Branches

| Branche    | Drupal                    | Front               |
|------------|--------------------------|---------------------|
| `dev`      | localhost:8080            | localhost:5173      |
| `pre-prod` | cms-preprod.watar.fr      | preprod.watar.fr    |
| `main`     | cms.watar.fr              | www.watar.fr        |

## Structure

```
drupal-factory/
├── drupal/          → Drupal 10 (Composer)
├── frontend/        → React/Vite
├── docker/          → docker-compose + nginx
├── themes/          → thèmes Drupal réutilisables
├── .github/         → CI/CD GitHub Actions
└── Makefile         → commandes utiles
```

## Multi-site (usine à site)

```bash
make site NAME="client-x" DOMAIN="client-x.fr"
```

## Modules installés

- JSON:API (core) — endpoints REST automatiques
- jsonapi_extras — personnalisation des endpoints
- config_split — configs par environnement
