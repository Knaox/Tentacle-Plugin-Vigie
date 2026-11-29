# Le contrat des vues de Tentacle — copie

Recopié OCTET POUR OCTET de `Tentacle-Coeur` `packages/shared/src/plugins/views/` (commit `459e7bce8`, vague 4G réunie — avant `bd9e0b955` de la 4F,
contrat v1 étendu : document `open`, `fresh`, `actions.style`, `list.thumb`, `tabs[].icon`, `tabs.sticky`, `slides[].eyebrow`), sans les tests. Vigie s'en sert dans SES tests :
chaque document qu'elle sert est relu par `readViewDocument` et doit en ressortir intact (rien de retiré).

Ne jamais le modifier ici : une évolution se fait dans Tentacle, puis se recopie.
