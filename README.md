# PDF Chatbot — Cloudflare Pages

## Structure

```
pdf-chatbot/
├── public/
│   ├── index.html
│   ├── script.js
│   └── style.css
├── functions/
│   └── api/
│       └── chat.js        ← Pages Function (POST /api/chat)
├── wrangler.toml
└── package.json
```

## Déploiement sur Cloudflare Pages

1. Connecte ton repo GitHub à Cloudflare Pages
2. **Build settings** :
   - Framework preset : `None`
   - Build command : *(laisser vide)*
   - Output directory : `public`
3. Active le binding **AI** dans :
   `Settings > Functions > AI Bindings` → ajouter `AI`
4. Déploie

> Le dossier `functions/` est détecté automatiquement par Cloudflare Pages
> pour créer les routes serverless. Pas besoin de `src/index.ts` ni de Worker séparé.
