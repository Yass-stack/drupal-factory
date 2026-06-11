# ── drupal-factory Makefile ──────────────────────────────────────
# Toutes les commandes utilisent Docker — pas besoin de PHP/Composer en local
COMPOSE = docker compose -f docker/docker-compose.yml
DRUPAL  = $(COMPOSE) exec drupal

# ── Setup ────────────────────────────────────────────────────────

install: ## 1ère installation complète
	@cp -n .env.example .env 2>/dev/null || true
	$(COMPOSE) up -d db
	@echo "Attente MySQL..."
	@sleep 10
	$(COMPOSE) run --rm drupal composer create-project drupal/recommended-project /tmp/drupal --no-interaction
	$(COMPOSE) run --rm drupal cp -r /tmp/drupal/. /var/www/html/
	$(COMPOSE) up -d
	@echo "\nDrupal installé. Ouvre http://localhost:8080 pour finir l'installation."

# ── Dev ──────────────────────────────────────────────────────────

up: ## Démarrer tous les services
	$(COMPOSE) up -d

down: ## Arrêter tous les services
	$(COMPOSE) down

logs: ## Voir les logs
	$(COMPOSE) logs -f

# ── Drupal ───────────────────────────────────────────────────────

drush: ## Lancer une commande drush (ex: make drush CMD="cr")
	$(DRUPAL) vendor/bin/drush $(CMD)

cr: ## Vider le cache Drupal
	$(DRUPAL) vendor/bin/drush cache:rebuild

cex: ## Exporter la config Drupal dans git
	$(DRUPAL) vendor/bin/drush config:export -y

cim: ## Importer la config Drupal depuis git
	$(DRUPAL) vendor/bin/drush config:import -y

require: ## Installer un module (ex: make require MOD="drupal/jsonapi_extras")
	$(DRUPAL) composer require $(MOD)

# ── Multi-site ───────────────────────────────────────────────────

site: ## Créer un nouveau site (ex: make site NAME="client-x" DOMAIN="client-x.fr")
	@mkdir -p drupal/web/sites/$(NAME)
	@cp drupal/web/sites/default/default.settings.php drupal/web/sites/$(NAME)/settings.php
	@echo "Site $(NAME) créé. Configure le domaine $(DOMAIN) dans drupal/web/sites/sites.php"

# ── Aide ─────────────────────────────────────────────────────────

help: ## Afficher cette aide
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-15s\033[0m %s\n", $$1, $$2}'

.DEFAULT_GOAL := help
