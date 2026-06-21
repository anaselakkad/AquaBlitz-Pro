# Thème Shopify — AquaBlitz

Thème Shopify (Online Store 2.0) personnalisé pour la boutique AquaBlitz Pro, pistolet à eau électrique.

## Structure

```
layout/      → theme.liquid (squelette HTML global)
templates/   → index.json, product.json, collection.json, cart.json, page.json, 404.json
sections/    → header, footer, hero, features, produits, FAQ, etc.
snippets/    → composants réutilisables (product-card)
assets/      → base.css, global.js
config/      → settings_schema.json, settings_data.json
locales/     → fr.default.json
```

## Installer et tester en local (optionnel, nécessite Shopify CLI)

```bash
npm install -g @shopify/cli @shopify/theme
shopify theme dev --store=ton-nom-de-boutique.myshopify.com
```

## Déployer ce thème sur ta boutique Shopify

Voir le guide complet dans la conversation, ou directement :

1. Connecte-toi à Shopify Admin → Boutique en ligne → Thèmes
2. Clique sur "Ajouter un thème" → "Connecter depuis GitHub"
3. Autorise Shopify à accéder à ton compte GitHub
4. Sélectionne ce dépôt et la branche `main`
5. Le thème apparaît dans tes thèmes, clique sur "Publier" pour le mettre en ligne

## Personnalisation

Toutes les couleurs, polices et textes sont modifiables depuis Shopify Admin → Personnaliser le thème, sans toucher au code.
