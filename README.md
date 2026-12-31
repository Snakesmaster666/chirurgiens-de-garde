# Chirurgiens de garde

Jeu de fête coopératif, de 2 à 4 téléphones. Il y a un grille-pain dans M. Tremblay, et personne dans l'équipe n'a toute l'information.

**Jouer : https://snakesmaster666.github.io/chirurgiens-de-garde/**

Un joueur crée la partie et envoie le lien ou le code de 4 lettres. Rien à installer, aucun compte, iPhone et Android ensemble.

## Les postes

| Poste | Ce qu'il fait | Ce qu'il ne sait pas |
|---|---|---|
| Chirurgien | Coupe, retire et soigne avec le doigt | Quoi faire, et le nom de ses outils |
| Instrumentiste | Lave les outils et passe le bon | Lequel est le bon |
| Anesthésiste | Garde le patient endormi, mais pas trop | Tout le reste |
| Interne | Lit un manuel mal traduit et une radio | Ce que voit le chirurgien |

À deux, chacun saute d'un poste libre à l'autre avec les onglets du bas.

## Comment les téléphones se parlent

La page est hébergée par GitHub Pages. Les téléphones s'échangent la partie par deux services de test gratuits et publics, [EMQX](https://www.emqx.com/en/mqtt/public-mqtt5-broker) et [HiveMQ](https://www.hivemq.com/public-mqtt-broker/). N'importe qui pourrait lire ces messages : seuls les coups joués et le nom de docteur choisi y passent. N'écrivez rien de personnel comme nom.

Pour jouer sans Internet, sur le Wi-Fi de la maison, voir `LISEZ-MOI.txt`.

## Les fichiers

- `jeu/moteur.js` : les règles et tous les textes
- `jeu/jeu.js` : l'affichage et les gestes
- `jeu/reseau.js` : la connexion entre téléphones
- `jeu/lib/` : [MQTT.js](https://github.com/mqttjs/MQTT.js) 5.18.1 (licence MIT)
- `serveur.py` : le relais pour le Wi-Fi
