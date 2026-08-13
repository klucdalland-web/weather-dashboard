# Weather Dashboard

Dashboard météo interactif en JavaScript vanilla — recherche de villes, prévisions sur 5 jours et historique de recherche via localStorage. Propulsé par l'API OpenWeatherMap.

## Lancer le projet

1. Créer une clé API sur [OpenWeatherMap](https://openweathermap.org/api)
2. Mettre la clé dans `js/config.js` (`API_KEY`)
3. Lancer un serveur local :

```bash
python3 -m http.server 5500
```

4. Ouvrir **http://localhost:5500** (pas le fichier `index.html` en double-clic)

## Architecture

```
weather-dashboard/
├── index.html
├── css/
│   ├── variables.css      # tokens (couleurs, espacements, breakpoints)
│   ├── reset.css
│   ├── base.css
│   ├── layout.css
│   └── components/        # styles par composant
├── js/
│   ├── app.js             # point d'entrée, orchestration
│   ├── config.js          # clé API + constantes
│   ├── api/
│   │   └── openweather.js # appels fetch OpenWeatherMap
│   ├── services/
│   │   └── history.js     # localStorage historique
│   ├── components/        # rendu UI (search, météo, forecast, history)
│   └── utils/
│       └── helpers.js     # debounce, formatage, escape HTML
```

## Fonctionnalités

- [x] Setup & architecture
- [x] Ville par défaut au démarrage (`DEFAULT_CITY` dans `config.js`)
- [x] Layout dashboard CSS Grid (widgets)
- [x] Météo actuelle (recherche + affichage)
- [x] Prévisions sur 5 jours
- [x] Historique de recherche (localStorage)
- [x] Formatage heures UNIX (`formatTime` → `18:00`)
- [x] Historique limité aux 5 dernières villes
