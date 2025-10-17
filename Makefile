# =============================================================================
# JAVA SPRING BOOT - MAKEFILE
# =============================================================================
# Description: Makefile pour projets Java Spring Boot avec MariaDB
# Version: 2.0
# =============================================================================

# =============================================================================
# CONFIGURATION
# =============================================================================

# Variables de couleur pour l'affichage
GREEN := \033[0;32m
YELLOW := \033[0;33m
RED := \033[0;31m
BLUE := \033[0;34m
CYAN := \033[0;36m
PURPLE := \033[0;35m
NC := \033[0m

# Variables du projet
APP_NAME := nyx
APP_VERSION := 0.0.1-SNAPSHOT
JAR_FILE := target/$(APP_NAME)-$(APP_VERSION).jar
PROPERTIES_FILE := src/main/resources/application.properties
JAVA_PID_FILE := java.pid

# Variables Docker
DOCKER_COMPOSE := docker compose
DOCKER_RUN := docker run

# Variables de base de données
DB_NAME := db_nyx
DB_HOST := 127.0.0.1
DB_PORT := 3306
DB_USER := root
DB_PASSWORD :=

# Variables temporaires
TEMP_DB_CONFIG := db-config.tmp
TEMP_PROPERTIES := tmp.properties
BACKUP_PREFIX := application.properties.backup

# Déclaration des targets comme PHONY
.PHONY: help start stop docker-up docker-down docker-logs docker-clean \
        db-configure db-show-config backup-config restore-config \
        build clean java test package install \
        clean-all clean-backups clean-temp \
        _create-db-template _apply-db-config _cleanup-temp-files

# Target par défaut
.DEFAULT_GOAL := help

# =============================================================================
# AIDE ET DOCUMENTATION
# =============================================================================

help: ## 🚀 Affiche cette aide
	@echo ""
	@echo "$(CYAN)╔══════════════════════════════════════════════════════════════════╗$(NC)"
	@echo "$(CYAN)║                    JAVA SPRING BOOT MAKEFILE                     ║$(NC)"
	@echo "$(CYAN)╚══════════════════════════════════════════════════════════════════╝$(NC)"
	@echo ""
	@grep -E '(^[a-zA-Z0-9_-]+:.*?##.*$$)|(^##)' $(MAKEFILE_LIST) | \
	awk 'BEGIN {FS = ":.*?## "}; \
	/^##/ {printf "$(YELLOW)%s$(NC)\n", substr($$0, 4)}; \
	!/^##/ {printf "  $(GREEN)%-20s$(NC) %s\n", $$1, $$2}'
	@echo ""

# =============================================================================
# GESTION DOCKER
# =============================================================================

## —— 🐳 Docker ————————————————————————————————————————————————————————————————

docker-up: ## Démarre les conteneurs Docker
	@echo "$(BLUE)🚀 Démarrage des conteneurs Docker...$(NC)"
	@$(DOCKER_COMPOSE) up -d
	@echo "$(GREEN)  ✅ Conteneurs démarrés$(NC)"

docker-down: ## Arrête et supprime les conteneurs Docker
	@echo "$(YELLOW) 🛑  Arrêt des conteneurs Docker...$(NC)"
	@$(DOCKER_COMPOSE) down --remove-orphans
	@echo "$(GREEN)  ✅ Conteneurs arrêtés et nettoyés$(NC)"

docker-stop: ## Arrête les conteneurs Docker (sans suppression)
	@echo "$(YELLOW) ⏸️  Arrêt des conteneurs Docker...$(NC)"
	@$(DOCKER_COMPOSE) stop
	@echo "$(GREEN)  ✅ Conteneurs arrêtés$(NC)"

docker-restart: ## Redémarre les conteneurs Docker
	@echo "$(BLUE) 🔄  Redémarrage des conteneurs Docker...$(NC)"
	@$(DOCKER_COMPOSE) down --remove-orphans
	@$(DOCKER_COMPOSE) up -d
	@echo "$(GREEN)  ✅ Conteneurs redémarrés$(NC)"

docker-logs: ## Affiche les logs des conteneurs
	@echo "$(BLUE) 📋 Logs des conteneurs Docker:$(NC)"
	@$(DOCKER_COMPOSE) logs -f

docker-status: ## Affiche le statut des conteneurs
	@echo "$(BLUE) 📊  Statut des conteneurs:$(NC)"
	@$(DOCKER_COMPOSE) ps

docker-clean: ## Nettoie les volumes et images Docker inutilisés
	@echo "$(YELLOW) 🧹 Nettoyage Docker...$(NC)"
	@docker system prune -f
	@echo "$(GREEN)  ✅ Nettoyage Docker terminé$(NC)"

# =============================================================================
# GESTION DE L'APPLICATION
# =============================================================================

## —— 🚀 Application ———————————————————————————————————————————————————————————

start: ## Démarre l'environnement complet (Docker + Application)
	@echo "$(CYAN)🚀 Démarrage de l'environnement complet...$(NC)"
	@$(MAKE) --no-print-directory docker-up
	@sleep 3
	@echo "$(BLUE) ⏳ Attente du démarrage de la base de données...$(NC)"
	@sleep 5
	@echo "$(GREEN)  ✅ Environnement prêt !$(NC)"

stop: ## Arrête l'environnement complet
	@echo "$(YELLOW) 🛑  Arrêt de l'application Java...$(NC)"
	@if [ -f $(JAVA_PID_FILE) ]; then \
		kill $$(cat $(JAVA_PID_FILE)) 2>/dev/null || true; \
		rm -f $(JAVA_PID_FILE); \
		echo "$(GREEN)✅ Application Java arrêtée$(NC)"; \
	else \
		echo "$(YELLOW) ⚠️  Aucun processus Java trouvé$(NC)"; \
	fi
	@$(MAKE) --no-print-directory docker-down
	@echo "$(GREEN)  ✅ Environnement arrêté$(NC)"


java: ## Exécute l'application Java en arrière-plan
	@echo "$(BLUE)☕ Exécution de l'application Java...$(NC)"
	@if [ ! -f "$(JAR_FILE)" ]; then \
		echo "$(RED) ❌ Fichier JAR non trouvé: $(JAR_FILE)$(NC)"; \
		echo "$(YELLOW) 💡 Exécutez 'make package' pour construire l'application$(NC)"; \
		exit 1; \
	fi
	@nohup java -jar $(JAR_FILE) > java.log 2>&1 &
	@echo $$! > $(JAVA_PID_FILE)
	@echo "$(GREEN)✅ Application Java démarrée (PID: $$(cat $(JAVA_PID_FILE)))$(NC)"
	@echo "$(YELLOW)💡 Logs dans java.log$(NC)"

# =============================================================================
# BUILD ET TESTS
# =============================================================================

## —— 🔨 Build & Tests ————————————————————————————————————————————————————————

clean: ## Nettoie les fichiers de build
	@echo "$(YELLOW) 🧹 Nettoyage des fichiers de build...$(NC)"
	@./mvnw clean
	@echo "$(GREEN)  ✅ Nettoyage terminé$(NC)"

test: ## Exécute les tests unitaires
	@echo "$(BLUE) 🧪 Exécution des tests...$(NC)"
	@./mvnw test
	@echo "$(GREEN)  ✅ Tests terminés$(NC)"

package: ## Compile et package l'application
	@echo "$(BLUE) 📦 Compilation et packaging...$(NC)"
	@./mvnw clean package -DskipTests
	@echo "$(GREEN)  ✅ Application packagée: $(JAR_FILE)$(NC)"

install: ## Installe l'application dans le repository local Maven
	@echo "$(BLUE) 🔧 Installation dans le repository local...$(NC)"
	@./mvnw clean install
	@echo "$(GREEN)  ✅ Installation terminée$(NC)"

build: ## Build complet avec tests
	@echo "$(BLUE) 🏗️  Build complet...$(NC)"
	@./mvnw clean package
	@echo "$(GREEN)  ✅ Build terminé$(NC)"

# =============================================================================
# CONFIGURATION DE BASE DE DONNÉES
# =============================================================================

## —— 🗄️  Base de Données —————————————————————————————————————————————————————

db-configure: ## Configure la base de données dans application.properties
	@echo "$(BLUE) ⚙️  Configuration de la base de données Spring Boot...$(NC)"
	@$(MAKE) --no-print-directory _create-db-template
	@$(MAKE) --no-print-directory _apply-db-config
	@$(MAKE) --no-print-directory _cleanup-temp-files
	@echo "$(GREEN)  ✅ Configuration base de données appliquée avec succès$(NC)"

db-show-config: ## Affiche la configuration actuelle de la base de données
	@echo "$(BLUE) 📋  Configuration actuelle dans $(PROPERTIES_FILE):$(NC)"
	@echo "$(CYAN)────────────────────────────────────────────────────────$(NC)"
	@if [ -f "$(PROPERTIES_FILE)" ]; then \
		cat $(PROPERTIES_FILE); \
	else \
		echo "$(RED) ❌ Fichier $(PROPERTIES_FILE) non trouvé$(NC)"; \
	fi
	@echo "$(CYAN)────────────────────────────────────────────────────────$(NC)"

backup-config: ## Sauvegarde la configuration actuelle
	@echo "$(BLUE) 💾 Sauvegarde de la configuration...$(NC)"
	@if [ -f "$(PROPERTIES_FILE)" ]; then \
		cp $(PROPERTIES_FILE) $(BACKUP_PREFIX).$(shell date +%Y%m%d_%H%M%S); \
		echo "$(GREEN)  ✅ Sauvegarde créée: $(BACKUP_PREFIX).$(shell date +%Y%m%d_%H%M%S)$(NC)"; \
	else \
		echo "$(RED) ❌ Fichier $(PROPERTIES_FILE) non trouvé$(NC)"; \
	fi

restore-config: ## Restaure la dernière sauvegarde de configuration
	@echo "$(BLUE) 🔄 Restauration de la dernière sauvegarde...$(NC)"
	@BACKUP_FILE=$$(ls -t $(BACKUP_PREFIX).* 2>/dev/null | head -n1); \
	if [ -n "$$BACKUP_FILE" ]; then \
		cp "$$BACKUP_FILE" $(PROPERTIES_FILE); \
		echo "$(GREEN)  ✅ Configuration restaurée depuis: $$BACKUP_FILE$(NC)"; \
	else \
		echo "$(RED) ❌ Aucune sauvegarde trouvée$(NC)"; \
	fi


# =========================
#  Créer une entité Java JPA + Lombok
# =========================
create-entity: ## Créer une classe dans le dossier Model, JPA + Lombok + id par défaut
	@GREEN="\033[0;32m"; YELLOW="\033[1;33m"; CYAN="\033[0;36m"; RED="\033[0;31m"; RESET="\033[0m"; \
	echo ""; \
	echo "$${CYAN}🚀 Création d'une entité Java (JPA + Lombok) dans src/main/java/com/papoel/nyx/model/$${RESET}"; \
	echo ""; \
	read -p "Nom de la classe (ex: Employee) : " CLASS_NAME; \
	if [ -z "$$CLASS_NAME" ]; then echo "$${RED}❌ Nom de classe requis$${RESET}"; exit 1; fi; \
	MODEL_DIR="src/main/java/com/papoel/nyx/model"; \
	REPO_DIR="src/main/java/com/papoel/nyx/repository"; \
	FILE_ENTITY="$$MODEL_DIR/$${CLASS_NAME}.java"; \
	FILE_REPO="$$REPO_DIR/$${CLASS_NAME}Repository.java"; \
	TMP_FIELDS=$$(mktemp); \
	mkdir -p "$$MODEL_DIR" "$$REPO_DIR"; \
	NEEDS_LOCALDATE=0; \
	echo ""; \
	echo "$${YELLOW}👉 Ajoutez vos champs (laisser vide pour terminer).$${RESET}"; \
	echo "$${CYAN}ℹ️  Le type par défaut est 'String' si vous ne renseignez rien.$${RESET}"; \
	while true; do \
		echo ""; \
		read -p "Nom du champ (laisser vide pour terminer) : " FIELD_NAME; \
		[ -z "$$FIELD_NAME" ] && break; \
		read -p "Type du champ (String, int, boolean, LocalDate, double, etc.) [String] : " FIELD_TYPE; \
		[ -z "$$FIELD_TYPE" ] && FIELD_TYPE="String"; \
		[ "$$FIELD_TYPE" = "LocalDate" ] && NEEDS_LOCALDATE=1; \
		printf "    private %s %s;\n" "$$FIELD_TYPE" "$$FIELD_NAME" >> "$$TMP_FIELDS"; \
	done; \
	echo ""; \
	read -p "Souhaitez-vous ajouter automatiquement createdAt / updatedAt ? (y/n) : " ADD_TIMESTAMPS; \
	[ "$$ADD_TIMESTAMPS" = "y" ] && NEEDS_LOCALDATE=1; \
	\
	echo "package com.papoel.nyx.model;" > "$$FILE_ENTITY"; \
	printf "\n" >> "$$FILE_ENTITY"; \
	printf "import jakarta.persistence.*;\n" >> "$$FILE_ENTITY"; \
	printf "import lombok.Data;\n" >> "$$FILE_ENTITY"; \
	printf "import lombok.NoArgsConstructor;\n" >> "$$FILE_ENTITY"; \
	if [ $$NEEDS_LOCALDATE -eq 1 ]; then printf "import java.time.LocalDateTime;\n" >> "$$FILE_ENTITY"; fi; \
	printf "\n@Data\n@Entity\n@NoArgsConstructor\n" >> "$$FILE_ENTITY"; \
	printf "public class %s {\n\n" "$$CLASS_NAME" >> "$$FILE_ENTITY"; \
	printf "    @Id\n    @GeneratedValue(strategy = GenerationType.IDENTITY)\n    private Long id;\n\n" >> "$$FILE_ENTITY"; \
	cat "$$TMP_FIELDS" >> "$$FILE_ENTITY"; \
	if [ "$$ADD_TIMESTAMPS" = "y" ]; then \
		printf "\n    private LocalDateTime createdAt;\n    private LocalDateTime updatedAt;\n\n" >> "$$FILE_ENTITY"; \
		printf "    @PrePersist\n    protected void onCreate() {\n        this.createdAt = LocalDateTime.now();\n        this.updatedAt = LocalDateTime.now();\n    }\n\n" >> "$$FILE_ENTITY"; \
		printf "    @PreUpdate\n    protected void onUpdate() {\n        this.updatedAt = LocalDateTime.now();\n    }\n" >> "$$FILE_ENTITY"; \
	fi; \
	printf "\n}\n" >> "$$FILE_ENTITY"; \
	rm -f "$$TMP_FIELDS"; \
	\
	echo "package com.papoel.nyx.repository;" > "$$FILE_REPO"; \
	printf "\nimport com.papoel.nyx.model.%s;\n" "$$CLASS_NAME" >> "$$FILE_REPO"; \
	printf "import org.springframework.data.jpa.repository.JpaRepository;\n" >> "$$FILE_REPO"; \
	printf "import org.springframework.stereotype.Repository;\n\n" >> "$$FILE_REPO"; \
	printf "@Repository\n" >> "$$FILE_REPO"; \
	printf "public interface %sRepository extends JpaRepository<%s, Long> {\n" "$$CLASS_NAME" "$$CLASS_NAME" >> "$$FILE_REPO"; \
	printf "    // Add custom method.\n}\n" >> "$$FILE_REPO"; \
	\
	echo ""; \
	echo "$${GREEN}✅ Entité créée : $${CYAN}$$FILE_ENTITY$${RESET}"; \
	echo "$${GREEN}✅ Repository créé : $${CYAN}$$FILE_REPO$${RESET}"; \
	echo ""

# =============================================================================
# NETTOYAGE
# =============================================================================

## —— 🧹 Nettoyage ————————————————————————————————————————————————————————————

clean-all: ## Nettoyage complet (build + temp + sauvegardes anciennes)
	@echo "$(YELLOW) 🧹 Nettoyage complet...$(NC)"
	@$(MAKE) --no-print-directory clean
	@$(MAKE) --no-print-directory clean-temp
	@$(MAKE) --no-print-directory clean-backups
	@echo "$(GREEN)  ✅ Nettoyage complet terminé$(NC)"

clean-temp: ## Supprime les fichiers temporaires
	@echo "$(YELLOW) 🧹 Suppression des fichiers temporaires...$(NC)"
	@rm -f $(TEMP_DB_CONFIG) $(TEMP_PROPERTIES)
	@echo "$(GREEN)  ✅ Fichiers temporaires supprimés$(NC)"

clean-backups: ## Supprime les sauvegardes anciennes (+ de 7 jours)
	@echo "$(YELLOW) 🧹 Suppression des sauvegardes anciennes...$(NC)"
	@find . -name "$(BACKUP_PREFIX).*" -mtime +7 -delete 2>/dev/null || true
	@echo "$(GREEN)  ✅ Sauvegardes anciennes supprimées$(NC)"

# =============================================================================
# FONCTIONS PRIVÉES
# =============================================================================

# Vérifier l'encodage du fichier application.properties (UTF-8 attendu)
check-encodage:
	@echo "$(PURPLE)🔍 Vérification de l'encodage du fichier application.properties...$(NC)"
	@if file -I src/main/resources/application.properties | grep -qi "charset=utf-8"; then \
		echo "$(GREEN)✅ Encodage correct : UTF-8$(NC)"; \
	else \
		echo "$(RED)❌ Mauvais encodage détecté !$(NC)"; \
		file -I src/main/resources/application.properties; \
		echo "$(YELLOW)➡️  Pour corriger : iconv -f ISO-8859-1 -t UTF-8 src/main/resources/application.properties > tmp && mv tmp src/main/resources/application.properties$(NC)"; \
		exit 1; \
	fi


# Création du template de configuration DB
_create-db-template:
	@echo "" > $(TEMP_DB_CONFIG)
	@echo "# URL JDBC avec MariaDB" >> $(TEMP_DB_CONFIG)
	@echo "spring.datasource.url=jdbc:mysql://$(DB_HOST):$(DB_PORT)/$(DB_NAME)?serverTimezone=UTC" >> $(TEMP_DB_CONFIG)
	@echo "" >> $(TEMP_DB_CONFIG)
	@echo "# Identifiants définis dans docker-compose" >> $(TEMP_DB_CONFIG)
	@echo "spring.datasource.username=$(DB_USER)" >> $(TEMP_DB_CONFIG)
	@echo "spring.datasource.password=$(DB_PASSWORD)" >> $(TEMP_DB_CONFIG)
	@echo "" >> $(TEMP_DB_CONFIG)
	@echo "# Hibernate" >> $(TEMP_DB_CONFIG)
	@echo "# Tips: \"create-drop\" en lieu et place de \"update\" uniquement pour des tests." >> $(TEMP_DB_CONFIG)
	@echo "#spring.jpa.hibernate.ddl-auto=update" >> $(TEMP_DB_CONFIG)
	@echo "spring.jpa.hibernate.ddl-auto=create-drop" >> $(TEMP_DB_CONFIG)
	@echo "" >> $(TEMP_DB_CONFIG)
	@echo "# spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQLDialect" >> $(TEMP_DB_CONFIG)
	@echo "spring.jpa.show-sql=true" >> $(TEMP_DB_CONFIG)
	@echo "spring.jpa.properties.hibernate.format_sql=true" >> $(TEMP_DB_CONFIG)

# Application de la configuration dans application.properties
_apply-db-config:
	@if [ ! -f "$(PROPERTIES_FILE)" ]; then \
		echo "$(RED) ❌ Fichier $(PROPERTIES_FILE) introuvable !$(NC)"; \
		exit 1; \
	fi
	@cp $(PROPERTIES_FILE) $(TEMP_PROPERTIES)
	@cat $(TEMP_DB_CONFIG) >> $(TEMP_PROPERTIES)
	@mv $(TEMP_PROPERTIES) $(PROPERTIES_FILE)

# Nettoyage des fichiers temporaires
_cleanup-temp-files:
	@rm -f $(TEMP_DB_CONFIG) $(TEMP_PROPERTIES)

# =============================================================================
# LANCER L'APPLICATION
# =============================================================================
run: ## Lance Docker + build + exécution Spring Boot
	@echo "$(CYAN)🚀 Démarrage complet de l'application Spring Boot + MySQL...$(NC)"
	@$(MAKE) --no-print-directory start
	@$(MAKE) --no-print-directory check-encodage
	@$(MAKE) --no-print-directory package
	@$(MAKE) --no-print-directory java
