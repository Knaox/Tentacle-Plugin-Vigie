# Le contrat des vues de Tentacle — copie

Recopié OCTET POUR OCTET de `Tentacle-TV` `packages/shared/src/plugins/views/` (« Mue », 24/12/2026 : `reveal`, `journey`,
`list.look`, `filters.look`, `logo`, le fond d'une sortie — tous facultatifs ; avant : vague 4M, 05/12/2026 : `list.thumb` « wide », la
vignette 16:9 d'un épisode ; avant elle, `Tentacle-Coeur` `459e7bce8` — contrat v1 étendu : document `open`, `fresh`,
`actions.style`, `list.thumb`, `tabs[].icon`, `tabs.sticky`, `slides[].eyebrow`), sans les tests. Vigie s'en sert dans SES tests :
chaque document qu'elle sert est relu par `readViewDocument` et doit en ressortir intact (rien de retiré).

Ne jamais le modifier ici : une évolution se fait dans Tentacle, puis se recopie.
