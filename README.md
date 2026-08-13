# Weather Dashboard

Dashboard météo interactif en JavaScript vanilla — recherche de villes, prévisions sur 5 jours et historique de recherche via localStorage. Propulsé par l'API OpenWeatherMap.

## Lancer le projet

1. Créer une clé API sur [OpenWeatherMap](https://openweathermap.org/api)
2. Mettre la clé dans `js/config.js` (`API_KEY`)
3. Lancer un serveur local :

```bash
python3 -m http.server 5500
```

4. Ouvrir http://localhost:5500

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
- [ ] Météo actuelle (recherche + affichage)
- [ ] Prévisions sur 5 jours
- [ ] Historique de recherche (localStorage)
- [ ] UI responsive & finitions
