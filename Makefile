# Canonical command interface. Every target runs inside Docker (compose.yaml).
# Run `make help` for the list. Without GNU Make, run the docker compose commands directly.

.DEFAULT_GOAL := help
SHELL := /bin/sh

COMPOSE ?= docker compose
RUN := $(COMPOSE) run --rm tools
# Host ports, if 3000/8080 are taken: make dev DEV_PORT=3001
export DEV_PORT ?= 3000
export WEB_PORT ?= 8080

.PHONY: help dev down lint typecheck test e2e build web check

help: ## List the available targets
	@awk 'BEGIN {FS = ":.*## "} /^[a-z][a-z0-9-]*:.*## / {printf "  \033[1m%-12s\033[0m %s\n", $$1, $$2}' $(MAKEFILE_LIST)

dev: ## Start the dev server and sync source changes (http://localhost:$DEV_PORT)
	$(COMPOSE) up --build --watch dev

down: ## Stop and remove the containers
	$(COMPOSE) --profile tools --profile web --profile e2e down --remove-orphans

lint: ## ESLint with zero warnings allowed
	$(RUN) npm run lint -- --max-warnings 0

typecheck: ## Generate route types and run the TypeScript check
	$(RUN) npm run typecheck

test: ## Unit tests (Vitest)
	$(RUN) npm test

e2e: ## Browser tests against the production image (Playwright)
	$(COMPOSE) --profile e2e up --build --attach e2e --exit-code-from e2e e2e

build: ## Production image build
	$(COMPOSE) --profile web build web

web: ## Serve the production image (http://localhost:$WEB_PORT)
	$(COMPOSE) --profile web up --build web

check: lint typecheck test e2e ## Everything to run before finishing a change
