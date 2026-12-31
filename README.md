# Chirurgiens de garde

Jeu coopératif, de 2 à 4 téléphones. Une appendicectomie, ou un grille-pain à retirer. Personne dans l'équipe n'a toute l'information : il faut se parler fort.

**Jouer : https://snakesmaster666.github.io/chirurgiens-de-garde/**

Un joueur crée la partie et envoie le lien ou le code de 4 lettres. Rien à installer, aucun compte, iPhone et Android ensemble.

## Les deux opérations

**Appendicectomie par voie de McBurney.** Treize temps opératoires, de l'incision à la fermeture de la peau : aponévrose du grand oblique ouverte dans le sens des fibres, muscles écartés sans être coupés, péritoine ouvert, appendice saisi à la Babcock, méso clampé puis lié, base liée et appendice sectionné, compte des compresses, fermeture plan par plan. L'anesthésiste a un moniteur (BIS, PA moyenne, pouls, SpO₂, EtCO₂, TOF) et règle le sévoflurane, la ventilation, le morphinique, le curare et l'éphédrine. Le chirurgien ne peut pas travailler si le patient n'est pas assez endormi, pas relâché, ou mal exposé. Une fois sur deux, il manque une compresse au compte.

**Le grille-pain.** La version pour rire, avec des organes qui ont des visages.

**Deux niveaux, à choisir avant de lancer.** *Sans conséquence* : un geste manqué fait perdre du temps, rien de plus. *Avec complications* : chaque geste manqué peut blesser. Une lame au mauvais endroit ouvre un vaisseau, une traction trop forte déchire le méso ; il faut alors aspirer, clamper et lier pendant que la pression artérielle chute, et l'anesthésiste doit remplir. Une pince serrée sur l'intestin, une ligature au mauvais endroit ou une anse prise dans la suture sont inscrites au compte rendu.

C'est un jeu, pas un outil d'apprentissage : la procédure est simplifiée et aucun geste n'y est enseigné.

## Les postes

| Poste | Ce qu'il fait | Ce qu'il ne sait pas |
|---|---|---|
| Chirurgien | Fait le geste, du bout du doigt | Où est la cible |
| Instrumentiste | Passe l'instrument demandé, compte les compresses | Lequel il faut |
| Anesthésiste | Garde le patient endormi, relâché et stable | Où en est l'opération |
| Interne | Lit le temps opératoire et tient les écarteurs | Ce que voit le chirurgien |

À deux, chacun saute d'un poste libre à l'autre avec les onglets du bas.

## D'où vient la procédure

Les étapes et les cibles des moniteurs ont été reprises de sources publiques : la fiche [incision de Mac Burney](https://vitrinelinguistique.oqlf.gouv.qc.ca/fiche-gdt/fiche/8443515/incision-de-mac-burney) de l'Office québécois de la langue française, [LITFL](https://litfl.com/mcburney-incision/), l'atlas de chirurgie pédiatrique de la [PSU](http://dynamic.psu.ac.th/kidsurgery.psu.ac.th/Pediatric%20surgery/KID/Atlas/L16.HTML), [Open Appendicectomy… How I do it](https://www.southsudanmedicaljournal.com/archive/may-2016/open-appendicectomy.how-i-do-it.html) du South Sudan Medical Journal, [The Medical Trench](https://themedicaltrench.com/articles/open-appendectomy), le seuil de TOF à 0,9 avant extubation d'[OpenAnesthesia](https://www.openanesthesia.org/nmb_reversal_assessment), et la [liste de contrôle chirurgicale](https://aorn.org/guidelines-resources/tool-kits/comprehensive-surgical-checklist) de l'AORN pour le compte des compresses.

## Comment les téléphones se parlent

La page est hébergée par GitHub Pages. Les téléphones s'échangent la partie par deux services de test gratuits et publics, [EMQX](https://www.emqx.com/en/mqtt/public-mqtt5-broker) et [HiveMQ](https://www.hivemq.com/public-mqtt-broker/). N'importe qui pourrait lire ces messages : seuls les coups joués et le nom de docteur choisi y passent. N'écrivez rien de personnel comme nom.

Pour jouer sans Internet, sur le Wi-Fi de la maison, voir `LISEZ-MOI.txt`.

## Les fichiers

- `jeu/moteur.js` : les règles du grille-pain
- `jeu/appendice.js` : les règles de l’appendicectomie, les treize temps et la surveillance
- `jeu/jeu.js` : l'affichage et les gestes
- `jeu/reseau.js` : la connexion entre téléphones
- `jeu/lib/` : [MQTT.js](https://github.com/mqttjs/MQTT.js) 5.18.1 (licence MIT)
- `serveur.py` : le relais pour le Wi-Fi
