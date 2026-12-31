# Journal des modifications

## next

- Corrige `impôt . montant` avec le barème standard : seule la part de l'impôt correspondant à l'activité est retenue quand le foyer fiscal a d'autres revenus imposables (l'impôt total du foyer reste disponible dans `impôt . barème standard . impôt net`)

## 1.0.0

### Breaking changes
- Remplace la question sur la commune par des questions sur la domiciliation : `établissement . zone` par défaut (inclut une distinction "Alsace-Moselle" inutilisée ici) ou `établissement . outre-mer` qui s'active lorsque `paramètres . domiciliation . distinction alsace-moselle` vaut `non`
- Requiert publicodes 1.8.1 ou plus récent
- Réorganise le calcul de l'impôt sur le revenu
- Supprime le calcul de l'impôt avec le taux neutre
- `indépendant . rémunération . nette . imposable` n'intègre plus les dividendes
- Déplace le calcul des prélèvements sociaux et du PFU des dividendes dans des règles propres `dividendes . [...]` (les règles `indépendant . dividendes . [...]` existent toujours mais pas les règles enfants)
- Supprime la règle `indépendant . dividendes . imposables` (elle devient superflue car le calcul de l'impôt intègre automatiquement les dividendes)
- Renomme `plafond sécurité sociale . métropole` en `plafond sécurité sociale . cas général`
- Renomme `indépendant . cotisations et contributions . cotisations . exonérations . Mayotte` en `indépendant . cotisations et contributions . Mayotte`
- Renomme `durée légale du travail . mensuelle` en `durée légale du travail`
- Renomme `protection sociale . retraite . complémentaire . RCI . valeur de service du point` en `[...] . valeur du point`
- Supprime le montant calculé par `protection sociale . retraite . complémentaire`
- Renomme `indépendant . profession libérale . réglementée . PAMC . dépassements d'honoraire` en ` [...] . dépassements d'honoraires`

### Nouveautés
- Ajoute la règle `protection sociale . retraite . complémentaire . valeur du point` regroupant RCI et Cipav
- Crée la règle `plafond sécurité sociale . mayotte`

### Mises à jour
- Revalorisation du Smic au 1er décembre 2026
- Mise à jour de la date (01/12/2026)
- Mise à jour de la cotisation de retraite complémentaire de la CARMF et de la CARCDSF

### Corrections
- Corrige le calcul de la CEHR
- Corrige l'imposition des dividendes
- Corrige l'abattement des revenus dans le calcul de l'assiette sociale à Mayotte
- Corrige l'unité de `protection sociale . invalidité et décès . capital décès . orphelin`
- Corrige la règle `protection sociale . retraite . complémentaire . points acquis` (inversion entre RCI et Cipav)


## 0.1.0

### Mises à jour
- Mise à jour de la date (01/07/2026)

### Corrections
- L'application de la réforme de l'Acre dépend de la date de création de l'entreprise
- La participation de la CPAM aux cotisations maladie et allocations familiales des PAMC s'applique après déduction des exonérations
- Les PAMC d'Outre-mer ne peuvent pas bénéficier de l'Acre

## 0.0.2

Modification de la configuration du paquet.

## 0.0.1

Création du paquet.
