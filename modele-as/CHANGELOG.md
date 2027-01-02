# Journal des modifications

## next

### Breaking changes
- Supprime la règle `assimilé salarié . régimes spécifiques . taux réduits . réduction de taux . cotisations ATMP taux minimum` : la réduction s'applique au taux AT/MP, pas au taux minimum de l'établissement

### Mises à jour
- Taux minimum pour la cotisation ATMP applicable depuis le 1er janvier 2026

### Corrections
- Corrige le taux AT/MP des journalistes, mannequins et artistes du spectacle, qui n'était pas calculé et rendait indéfini le total des cotisations employeur

## 1.0.0

### Breaking changes
- Utilise la règle `établissement . zone` pour déterminer les règles de calculs spécifiques (la commune ne sert plus que pour le taux versement mobilité)
- Requiert publicodes 1.8.1 ou plus récent
- Réorganise le calcul de l'impôt sur le revenu
- Supprime le calcul de l'impôt avec le taux neutre
- Renomme `plafond sécurité sociale . métropole` en `plafond sécurité sociale . cas général`
- Renomme `durée légale du travail . mensuelle` en `durée légale du travail`
- Supprime les règles vides `assimilé salarié . cotisations . prévoyances . conventionnelle`
- Supprime les règles enfants de `assimilé salarié . cotisations . prévoyances . incapacité invalidité décès`
- Corrige les possibilités de `entreprise . salariés . effectif . seuil`
- Supprime la règle enfant `assimilé salarié . rémunération . nette . imposable . sans déductions` (utiliser directement `assimilé salarié . rémunération . nette . imposable`)
- Supprime le montant calculé par `protection sociale . retraite . complémentaire`
- Renomme `protection sociale . retraite . trimestres` en `protection sociale . retraite . base . trimestres`
- Renomme `protection sociale . retraite . base . cotisée` en `protection sociale . retraite . base . revenu cotisé`

### Nouveautés
- Crée la règle `plafond sécurité sociale . mayotte`
- Ajoute les dividendes
- Ajoute une question sur la zone géographique

### Mises à jour
- Reformule les questions qui s'adressaient à un salarié pour s'adresser au dirigeant (taux réduits, profession, fonction support AT/MP, complémentaire santé, avantages en nature)
- `assimilé salarié . rémunération . avantages en nature . ntic` vaut `non` par défaut : l'avantage NTIC n'est plus compté s'il n'a pas été déclaré
- Revalorisation du Smic au 1er décembre 2026
- Mise à jour de la date (01/12/2026)
- Mise à jour de la valeur du point de retraite complémentaire Agirc-Arrco


### Corrections
- Corrige le calcul de la CEHR
- Borne à 0 l'inversion de `assimilé salarié . rémunération . salaire brut`, qui renvoyait -1 000 000 €/an lorsque la rémunération totale valait 0 €
- Rend `assimilé salarié . cotisations . prévoyances` non applicable en l'absence de rémunération brute
- Corrige le calcul du montant net social : suppression de l'Acre, suppression de la double prise en compte des avantages en nature, ajout des cotisations patronales de prévoyances et déduction des avantages en nature de nourriture


## 0.1.0

### Mises à jour
- Mise à jour de la date (01/07/2026)

### Corrections
- L'application de la réforme de l'Acre dépend de la date de création de l'entreprise

## 0.0.2

Modification de la configuration du paquet.

## 0.0.1

Création du paquet.
