# Journal des modifications

## next

### Breaking changes
- Requiert publicodes 1.8.1 ou plus récent
- Réorganise le calcul de l'impôt sur le revenu
- Supprime le calcul de l'impôt avec le taux neutre
- Renomme `plafond sécurité sociale . métropole` en `plafond sécurité sociale . cas général`
- Renomme `durée légale du travail . mensuelle` en `durée légale du travail`
- Supprime les règles vides `assimilé salarié . cotisations . prévoyances . conventionnelle`
- Supprime les règles enfants de `assimilé salarié . cotisations . prévoyances . incapacité invalidité décès`
- Corrige les possibilités de `entreprise . salariés . effectif . seuil`
- Supprime la règle enfant `assimilé salarié . rémunération . nette . imposable . sans déductions` (utiliser directement `assimilé salarié . rémunération . nette . imposable`)

### Nouveautés
- Crée la règle `plafond sécurité sociale . mayotte`
- Ajoute les dividendes
- Taux collectifs AT/MP 2026 par code risque : la règle `établissement . code risque` permet de choisir le domaine d'activité, dont `établissement . taux ATMP . taux collectif` déduit le taux (le taux moyen reste la valeur par défaut, et `taux collectif` peut toujours être saisi directement)

### Mises à jour
- Reformule les questions qui s'adressaient à un salarié pour s'adresser au dirigeant (taux réduits, profession, fonction support AT/MP, complémentaire santé, avantages en nature)
- `assimilé salarié . rémunération . avantages en nature . ntic` vaut `non` par défaut : l'avantage NTIC n'est plus compté s'il n'a pas été déclaré
- Revalorisation du Smic au 1er décembre 2026
- Mise à jour de la date (01/12/2026)
- Mise à jour de la valeur du point de retraite complémentaire Agirc-Arrco


### Corrections
- Corrige le calcul de la CEHR


## 0.1.0

### Mises à jour
- Mise à jour de la date (01/07/2026)

### Corrections
- L'application de la réforme de l'Acre dépend de la date de création de l'entreprise

## 0.0.2

Modification de la configuration du paquet.

## 0.0.1

Création du paquet.
