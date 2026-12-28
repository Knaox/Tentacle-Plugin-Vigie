# Changelog — Vigie

Notes de version du plugin, lues par le workflow de publication (`.github/workflows/publish.yml`)
pour la Release GitHub ET le champ `changelog` du marketplace.

Format (bilingue) — un bloc par version, plus récent en haut :

```
## [X.Y.Z]
### FR
- Ligne de note en français
### EN
- English note line
```

Si aucun bloc ne correspond à la version publiée, le workflow retombe sur le
sujet du commit (publication sans friction). Le numéro de version est
auto-bumpé par le message du commit (`feat`→mineure, `fix`→patch, `!`→majeure).

---

## [1.34.2]
### FR
- **« Demander d'autres saisons » ne s'affiche que s'il en reste à demander** : une saison déjà demandée n'est plus proposée une seconde fois
- **Ma liste et J'aime ne se disent plus éteints quand Vigie n'a pas encore la réponse** : leur état arrive juste après, au lieu d'un faux « non »
### EN
- **"Request more seasons" only shows when some are left to request**: a season already requested is no longer offered a second time
- **My List and Like no longer look off while Vigie is still waiting for the answer**: their state arrives right after, instead of a wrong "no"

## [1.34.1]
### FR
- **Des pages qui s'ouvrent bien plus vite** : Découvrir et la fiche d'un titre arrivent avec l'essentiel, le reste se complète juste après, sans déplacer ce que vous regardez
- **Une page déjà vue se rouvre aussitôt**, et se met à jour derrière
- Un service lent (Sonarr, plateformes) ne retient plus toute la page
### EN
- **Pages open much faster**: Discover and a title's page arrive with the essentials, the rest fills in right after, without moving what you are looking at
- **A page you have already seen reopens at once**, and updates behind the scenes
- A slow service (Sonarr, streaming platforms) no longer holds up the whole page

## [1.34.0]
### FR
- **Mes demandes en mur d'affiches** : une affiche en gris reprend ses couleurs à mesure que le titre arrive, avec son pourcentage, son parcours et l'heure d'arrivée estimée
- **La fiche d'un titre demandé montre où il en est** : demandé, en route, rangement, chez vous
- **Des filtres plus clairs**, en pastilles, avec les plateformes les plus connues d'abord et une recherche
- **Le calendrier en images** : la semaine, la liste ou le mois
- **Hors de ses pages** : vos demandes en route sur l'accueil, la saison qui manque sur la fiche d'une série, et le nombre de demandes dans la barre (application de bureau et serveur Tentacle 1.60)
- Une application plus ancienne garde l'affichage d'avant
### EN
- **My requests as a wall of posters**: a grey poster gets its colours back as the title arrives, with its percentage, its journey and an estimated time of arrival
- **A requested title's page shows where it stands**: requested, on the way, being sorted, at home
- **Clearer filters**, as pills, with the best-known platforms first and a search
- **The calendar in pictures**: week, list or month
- **Outside its own pages**: your requests on the way on the home screen, the missing season on a show's page, and the number of requests in the sidebar (Tentacle desktop app and server 1.60)
- An older app keeps the previous display

## [1.33.0]
### FR
- **La fiche d'un titre en pleine largeur** dans l'application de bureau : la distribution et les titres similaires ne sont plus coupés ; les saisons se choisissent en pastilles, et la saison ouverte montre ses épisodes — vignette, date et heure, durée, résumé court et état : disponible, en route avec son avancement, demandé, manquant, pas encore sorti…
- **Ma liste, J'aime et Noter sur la fiche d'un titre**, avec leur état ; un titre pas encore là se met de côté pour son arrivée
- Le calendrier encadre toujours le jour même, et passe au lendemain à minuit
- Les vignettes d'épisodes s'affichent aussi avec Seerr 3 et quand TVDB fournit les métadonnées (animés) ; un épisode sans image ne clignote plus
- Demande le serveur Tentacle 1.50.0 ou plus récent ; les serveurs plus anciens gardent la version 1.31.0
### EN
- **A title's page uses the full width** in the desktop app: the cast and similar titles are no longer cut off; seasons are picked as pills, and the open season lists its episodes — thumbnail, date and time, runtime, short summary and status: available, on the way with its progress, requested, missing, not yet released…
- **My List, Like and Rate on a title's page**, with their state; a title that is not there yet is set aside for its arrival
- The calendar always frames today, and moves on to the next day at midnight
- Episode thumbnails also show with Seerr 3 and when TVDB provides the metadata (anime); an episode without an image no longer flickers
- Requires Tentacle server 1.50.0 or later; older servers keep version 1.31.0

## [1.32.0]
### FR
- **Vigie dans la nouvelle application de bureau Tentacle** : Découvrir, le catalogue, le calendrier des sorties, Mes demandes, la fiche d'un titre, ses saisons et la page d'une personne s'affichent nativement, au même soin que le reste de l'application
- **Demander un film en un clic** depuis sa fiche : « Demander » est le premier bouton, et un choix de qualité n'apparaît que s'il y en a un à faire ; une série garde « Choisir les saisons »
- **L'état d'une demande se lit d'un coup d'œil** : « Demandé », « En route », « Disponible », sur les affiches comme sur la fiche
- Les réglages de Vigie, ses utilisateurs et ses profils se règlent aussi depuis l'application de bureau
- Demande le serveur Tentacle 1.50.0 ou plus récent ; les serveurs plus anciens gardent la version 1.31.0
### EN
- **Vigie in the new Tentacle desktop app**: Discover, the catalog, the release calendar, My requests, a title's page, its seasons and a person's page are drawn natively, with the same care as the rest of the app
- **Request a movie in one click** from its page: "Request" is the first button, and a quality choice only shows when there is one to make; a series keeps "Choose seasons"
- **A request's status at a glance**: "Requested", "On the way", "Available", on posters and on the title page
- Vigie's settings, users and profiles can also be managed from the desktop app
- Requires Tentacle server 1.50.0 or later; older servers keep version 1.31.0

## [1.31.0]
### FR
- **« Votre demande est en attente »** : quand une demande se bloque, un seul avis dit le titre, ce qui se passe et ce qu'il faut en attendre — « ça se réglera tout seul » seulement là où c'est vrai
- **Une source morte ne bloque plus une demande** : un téléchargement sans un octet reçu pendant six heures voit sa source écartée (ce fichier-là seulement, jamais le titre) et la recherche relancée
- Avec le serveur Tentacle 1.31.1 ou plus récent, l'avis arrive aussi en notification push ; avant, il reste dans la cloche
### EN
- **"Your request is on hold"**: when a request gets stuck, a single notice gives the title, what is happening and what to expect — "this will sort itself out" only where it is true
- **A dead source no longer stalls a request**: a download with not a single byte received for six hours has its source dropped (that file only, never the title) and the search restarted
- With Tentacle server 1.31.1 or later, the notice also arrives as a push notification; before that, it stays in the bell

## [1.30.0]
### FR
- **Le résumé des titres à demander sur les téléviseurs** : la carte ouverte d'un film ou d'une série absent de la bibliothèque montre son résumé, en phrases entières, au lieu d'une zone vide
- Les listes ne l'attendent jamais : les résumés déjà connus arrivent aussitôt, les autres se remplissent en arrière-plan
### EN
- **Summaries of titles to request on TVs**: the open card of a movie or show missing from the library shows its summary, in full sentences, instead of an empty area
- Lists never wait for it: known summaries show up right away, the others fill in in the background

## [1.29.0]
### FR
- **L'aperçu au survol suit le délai choisi dans Tentacle** : la mini-carte d'un titre à demander paraît au même moment que l'aperçu des cartes de la bibliothèque — 800 ms par défaut, à régler dans les réglages de Tentacle
- Le délai réglable arrive avec Tentacle 1.30.0 ; avec une version plus ancienne, l'aperçu garde son rythme d'avant
### EN
- **The hover preview follows the delay chosen in Tentacle**: the mini card of a title to request shows up at the same moment as the preview of library cards — 800 ms by default, adjustable in Tentacle's settings
- The adjustable delay comes with Tentacle 1.30.0; with an older version, the preview keeps its previous timing

## [1.28.0]
### FR
- **Le contrôle parental de Jellyfin s'applique à Vigie** : un profil limité par une note maximale ne voit, dans la découverte, la recherche, les fiches, les sagas, les filmographies, le calendrier et « Mes demandes », aucun titre au-dessus de son âge — et ne peut pas en demander un. Les rangées et la grille se remplissent de titres permis, sans trou ; une fiche interdite dit simplement « Non disponible pour ce profil ». Un invité de la Famille suit son propre contrôle parental
- **Une notification mène à sa demande** : un titre arrivé ouvre sa fiche ; « en route », bloqué, refusé ou en échec ouvre « Mes demandes », cherchée sur le titre, la demande mise en évidence
- **Des états de demande justes** : « en route » n'est annoncé qu'une fois la récupération réellement partie, et l'état le plus avancé l'emporte quand un titre a plusieurs copies ou plusieurs demandes
- **Pourquoi c'est bloqué, dit en clair** : un import refusé ou un blocage (fichier non reconnu, qualité, espace disque, source morte…) est expliqué dans « Mes demandes » et par UNE notification par cause et par titre — avec ce qu'il faut en attendre
- Le contrôle parental et les notifications qui mènent à la demande demandent le serveur Tentacle 1.30.0 ; avec un serveur plus ancien, rien ne change
### EN
- **Jellyfin's parental controls apply to Vigie**: a profile limited by a maximum rating sees no title above its age in discovery, search, title pages, collections, filmographies, the calendar and "My requests" — and can't request one. Rows and the grid fill up with allowed titles, with no gaps; a forbidden title page simply says "Not available for this profile". A Family guest follows their own parental controls
- **A notification leads to its request**: an arrived title opens its page; "on its way", blocked, declined or failed opens "My requests", searched on the title, with the request highlighted
- **Accurate request states**: "on its way" is only announced once the transfer has really started, and the most advanced state wins when a title has several copies or several requests
- **Why it's blocked, in plain words**: a refused import or a block (unrecognised file, quality, disk space, dead source…) is explained in "My requests" and by ONE notification per cause and per title — with what to expect
- Parental controls and notifications that lead to the request require Tentacle server 1.30.0; with an older server, nothing changes

## [1.27.1]
### FR
- **Des aperçus presque instantanés** : la mini-carte paraît plus tôt et sa vidéo joue dès qu'elle paraît ; avec Tentacle 1.30.0, les affiches à l'écran font préparer leur aperçu d'avance par le serveur — le survol d'un titre à demander n'attend plus
### EN
- **Near-instant previews**: the mini card shows up sooner and its video plays as soon as it does; with Tentacle 1.30.0, the posters on screen have their preview prepared ahead by the server — hovering a title to request no longer waits

## [1.27.0]
### FR
- **Les bandes-annonces de Tentacle, dans Vigie** : le bouton et les extras d'une fiche montrent la même liste que les fiches de Tentacle — AlloCiné (VF, VOSTFR), TMDB, Jellyfin, Jellyseerr —, dans la langue du serveur d'abord, avec sous chaque vignette la saison, la version (VF, VOSTFR, VO) et l'origine
- **Le lecteur complet de Tentacle, sans publicité** : un clic ouvre le petit lecteur de Tentacle posé sur la page — qualité, sous-titres, liste des bandes-annonces, plein écran sur demande —, en partant de celle choisie. Si YouTube bride le serveur, le lecteur officiel de YouTube prend le relais, et le dit
- **L'aperçu au survol en VF d'AlloCiné** : l'aperçu choisit la même bande-annonce que le bouton, la VF d'AlloCiné comprise quand le serveur est en français
- **L'aperçu au survol se lance de nouveau** : les navigateurs récents (et l'application de bureau) empêchaient Vigie de lire la vidéo d'un serveur du réseau local — aucun aperçu ne partait. Tentacle la lit désormais pour Vigie
- **Le volume de l'aperçu se règle dans la mini-carte** : au survol du bouton du son, une réglette ; le réglage est retenu, le même que sur les affiches de Tentacle
- **L'aperçu au survol, corrigé** : une affiche a désormais un aperçu aussi grand que celui d'une vignette de Tentacle, revenir sur une affiche reprend la bande-annonce là où on l'avait quittée, et un seul survol suffit, même quand le serveur met du temps à répondre
- **Demande désormais le serveur Tentacle 1.28.0 ou plus récent** pour s'installer. La liste du serveur, le lecteur, le volume et les aperçus sur un serveur local arrivent avec Tentacle 1.30.0 ; avec une version plus ancienne, les bandes-annonces et les aperçus restent ceux d'avant
### EN
- **Tentacle's trailers, in Vigie**: the button and the extras of a title show the same list as Tentacle's pages — AlloCiné (French dub, French subtitles), TMDB, Jellyfin, Jellyseerr —, in the server's language first, with the season, the version and the origin under each thumbnail
- **Tentacle's full player, without ads**: a click opens Tentacle's small player over the page — quality, subtitles, the list of trailers, full screen on demand —, starting from the chosen one. If YouTube throttles the server, YouTube's official player takes over, and says so
- **Hover preview from AlloCiné**: the preview picks the same trailer as the button, AlloCiné's French dub included when the server is in French
- **Hover previews start again**: recent browsers (and the desktop app) prevented Vigie from reading the video from a server on the local network — no preview ever started. Tentacle now reads it for Vigie
- **Set the preview volume in the mini-card**: hover the sound button for a slider; the setting is remembered, the same as on Tentacle's posters
- **Hover preview, fixed**: a poster's preview is now as large as a Tentacle thumbnail's, hovering a poster again resumes the trailer where it was left, and a single hover is enough, even when the server is slow to answer
- **Now requires Tentacle server 1.28.0 or later** to install. The server's list, the player, the volume and previews from a local server come with Tentacle 1.30.0; with an older version, trailers and previews stay as before

## [1.26.0]
### FR
- **L'aperçu de la bande-annonce au survol** : comme sur les affiches de Tentacle, une affiche survolée un instant s'agrandit en mini-carte et lance sa bande-annonce, avec le son — puis « Demander », « Ma liste », « J'aime », la note et « Plus d'infos » sous la vidéo. Dans une rangée, les affiches voisines s'écartent pour lui faire place
- **Rien ne bouge sans bande-annonce**, rien ne part quand on balaie une rangée ou qu'on fait défiler la page, et repasser sur une affiche ne redemande rien
- Suit les réglages de Tentacle : aperçus coupés, son coupé, économie de données et hors ligne valent aussi dans Vigie. Pas d'aperçu au doigt (téléphone, tablette)
- Demande le serveur Tentacle 1.29.0 ou plus récent ; avec un serveur plus ancien, rien ne change
### EN
- **Trailer preview on hover**: as on Tentacle's posters, a poster hovered for a moment grows into a mini-card and starts its trailer, with sound — then "Request", "My list", "Like", the rating and "More info" under the video. In a row, the neighbouring posters move aside to make room
- **Nothing moves without a trailer**, nothing starts while sweeping a row or scrolling the page, and hovering a poster again asks for nothing
- Follows Tentacle's settings: previews off, sound off, data saver and offline also apply in Vigie. No preview by touch (phone, tablet)
- Requires Tentacle server 1.29.0 or later; with an older server, nothing changes

## [1.25.5]
### FR
- **Une panne n'est pas une suppression** : avant de retirer la demande d'un titre parti, Vigie demande à Jellyfin si les dossiers de ses bibliothèques répondent. Un NAS débranché, un partage perdu, un disque en panne : rien n'est retiré, et les titres restent « Demandé »
- **Ce qui est parti pendant une panne attend que Jellyfin ait relu sa médiathèque** une fois les dossiers revenus — Vigie lance lui-même l'analyse ; ce qui n'en revient pas a bien été supprimé, et sa demande part
- **Plus de limite à vingt titres** : supprimer beaucoup de titres d'un coup retire toutes leurs demandes, après la même vérification par Jellyfin
### EN
- **An outage is not a deletion**: before removing the request of a title that left, Vigie asks Jellyfin whether its library folders respond. An unplugged NAS, a lost share, a failed disk: nothing is removed, and the titles stay "Requested"
- **What left during an outage waits for Jellyfin to rescan its library** once the folders are back — Vigie starts the scan itself; what doesn't come back was really deleted, and its request goes
- **No more twenty-title limit**: deleting many titles at once removes all their requests, after the same check by Jellyfin

## [1.25.4]
### FR
- **Nouveau réglage — « Une série supprimée part en entier »** (désactivé par défaut) : quand une série est supprimée de Jellyfin, sa demande part entièrement, même pour les saisons et épisodes encore attendus — Sonarr cesse de la surveiller, ses prochaines sorties n'arrivent pas. Elle se redemande aussitôt, en entier ou saison par saison. Une redemande faite depuis n'est jamais touchée
### EN
- **New setting — "A deleted series goes entirely"** (off by default): when a series is deleted from Jellyfin, its whole request goes, even for seasons and episodes still on their way — Sonarr stops monitoring it, its next releases don't come. It can be requested again right away, whole or season by season. A request made since is never touched

## [1.25.3]
### FR
- **Un titre supprimé de Jellyfin se redemande tout de suite** : sa demande d'avant est considérée comme supprimée, comme le fait Jellyseerr — plus de « Demandé » qui bloque. Un film, une série entière ou une seule saison : chacun se redemande, saison par saison s'il le faut
- **La demande part avec le titre, toujours** : quand un titre est supprimé de Jellyfin, sa demande disparaît aussi de Vigie et de Jellyseerr, et quitte Mes demandes. Ce n'est plus une option : le réglage « Supprimer la demande avec le titre » disparaît. Les titres supprimés ces 30 derniers jours sont rattrapés
- **Redemander n'attend rien** : la demande d'avant est retirée sur-le-champ, puis la nouvelle part
- **Rien de perdu à tort** : une saison encore attendue continue d'arriver ; une redemande n'est jamais retirée ; ce que Sonarr ou Radarr font redescendre attend ; un film ou une série dont Sonarr ou Radarr ont encore les fichiers ne quitte pas leur liste, ils cessent seulement de le surveiller ; une vague de suppressions d'un coup (disque débranché) n'emporte rien, même des heures après, même revenue en partie
### EN
- **A title deleted from Jellyfin can be requested again right away**: its earlier request is treated as deleted, as Jellyseerr does — no more blocking "Requested". A movie, a whole series or a single season: each can be requested again, season by season if needed
- **The request always goes with the title**: when a title is deleted from Jellyfin, its request also leaves Vigie, Jellyseerr and My requests. It is no longer an option: the "Delete the request with the title" setting is gone. Titles deleted in the last 30 days are caught up
- **Requesting again waits for nothing**: the earlier request is removed on the spot, then the new one goes out
- **Nothing lost by mistake**: a season still on its way keeps coming; a new request is never removed; what Sonarr or Radarr are downloading again waits; a movie or series whose files Sonarr or Radarr still have stays in their list, they only stop monitoring it; a sudden wave of deletions (unplugged disk) removes nothing, even hours later, even partly back

## [1.25.2]
### FR
- **Une série dont il ne reste que le dossier n'est plus « En partie »** : Vigie ne compte plus une série que par ses vrais épisodes. Un dossier vide laissé dans Jellyfin la fait passer « Demandé » (ou « Demander »), et l'option « Supprimer la demande avec le titre » agit enfin dessus
- **Jellyseerr remis d'aplomb** : quand Vigie supprime la dernière demande d'un titre que Jellyfin n'a plus, Jellyseerr cesse de le dire « partiellement disponible » — le titre redevient demandable
- **Redemander un titre supprimé fonctionne, option active** : seule la demande d'avant la suppression est retirée, jamais une nouvelle
- **L'option ne retire plus une demande qui attend encore une saison jamais arrivée** : supprimer la saison 1 n'annule plus la saison 2 en route
- **Sonarr et Radarr restent rangés** : une demande supprimée retire le film de Radarr (sauf si une autre demande l'attend encore) ; pour une série, Sonarr cesse de surveiller ses saisons, et la série est retirée quand plus aucune n'est surveillée. Les fichiers ne partent que si vous l'avez demandé
- **Nouveau, pour l'administrateur — « Tout le serveur » dans Mes demandes** : les demandes de tous les comptes, avec qui les a faites et quand, une recherche par titre ou par compte, et les mêmes actions que pour les vôtres
- La suppression groupée supprime aussi les demandes faites directement dans Jellyseerr
### EN
- **A series with only its folder left is no longer "Partially available"**: Vigie now counts a series by its real episodes only. An empty folder left in Jellyfin shows it as "Requested" (or "Request"), and the "Delete the request with the title" option finally acts on it
- **Jellyseerr set straight**: when Vigie deletes the last request of a title Jellyfin no longer has, Jellyseerr stops calling it "partially available" — the title can be requested again
- **Requesting a deleted title again works with the option on**: only the request made before the deletion is removed, never a new one
- **The option no longer removes a request still waiting for a season that never arrived**: deleting season 1 no longer cancels season 2 on its way
- **Sonarr and Radarr stay tidy**: a deleted request removes the movie from Radarr (unless another request still waits for it); for a series, Sonarr stops monitoring its seasons, and the series is removed once none is monitored. Files only go if you asked for it
- **New, for the administrator — "Whole server" in My requests**: every account's requests, with who made them and when, a search by title or account, and the same actions as your own
- Bulk delete also deletes requests made directly in Jellyseerr

## [1.25.1]
### FR
- **Un titre supprimé de Jellyfin n'est plus « Disponible »** : Vigie le voit dès que Jellyfin l'a perdu, sans attendre la synchronisation de Jellyseerr, et le dit « Demandé » tant que sa demande existe — partout : recherche, cartes de Tentacle, catalogue, fiche, Mes demandes
- **Une demande supprimée dans Jellyseerr disparaît de Vigie en quelques secondes**, et le titre se redemande aussitôt, y compris depuis la barre de recherche de Tentacle
- **Redemander un titre ou une saison supprimés fonctionne du premier coup** : plus de « déjà demandé » ni de « disponible » à tort
- **Nouvelle option — « Supprimer la demande avec le titre »** (désactivée par défaut) : quand un titre est supprimé de Jellyfin, sa demande disparaît aussi de Vigie et de Jellyseerr, et Sonarr ou Radarr cessent de le surveiller. Une vague de suppressions d'un coup (disque débranché) n'emporte rien
- Le hub se met à jour tout seul quand un titre ou une demande change, sans recharger la page
### EN
- **A title deleted from Jellyfin is no longer "Available"**: Vigie sees it as soon as Jellyfin loses it, without waiting for Jellyseerr's sync, and shows it "Requested" while its request exists — everywhere: search, Tentacle cards, catalog, details, My requests
- **A request deleted in Jellyseerr leaves Vigie within seconds**, and the title can be requested again right away, including from Tentacle's search bar
- **Requesting a deleted title or season again works the first time**: no more wrong "already requested" or "available"
- **New option — "Delete the request with the title"** (off by default): when a title is deleted from Jellyfin, its request also leaves Vigie and Jellyseerr, and Sonarr or Radarr stop monitoring it. A sudden wave of deletions (unplugged disk) removes nothing
- The hub updates on its own when a title or a request changes, no reload needed

## [1.25.0]
### FR
- **Vigie suit Tentacle sur sa nouvelle base de données** : cette version exige Tentacle 1.25 ou plus récent ; vos demandes, réglages et comptes passent tels quels, rien ne change à l'usage
- **Le plafond de demandes par jour suit l'heure du serveur**, quelle que soit celle de la base de données
- Les serveurs Tentacle plus anciens ne se voient plus jamais proposer une version de Vigie qu'ils ne peuvent pas faire tourner
### EN
- **Vigie follows Tentacle onto its new database**: this version requires Tentacle 1.25 or later; your requests, settings and accounts carry over as they are, nothing changes in use
- **The daily request limit follows the server's clock**, whatever the database's time zone
- Older Tentacle servers are never offered a Vigie version they cannot run

## [1.24.2]
### FR
- **Vos demandes ne peuvent plus disparaître au démarrage** : une base de données momentanément occupée ou lente ne provoque plus la suppression de la liste des demandes ; un souci se signale dans le journal du serveur, sans rien effacer
- **Les listes de demandes paginées ne répètent ni ne sautent plus une demande**, et les classements des statistiques restent stables d'un affichage à l'autre
### EN
- **Your requests can no longer vanish at startup**: a briefly busy or slow database no longer wipes the request list; a problem is reported in the server log, with nothing erased
- **Paginated request lists no longer repeat or skip a request**, and statistics rankings stay stable from one view to the next

## [1.24.0]
### FR
- **Un titre absent de la bibliothèque s'ouvre directement dans le catalogue** depuis « Affiner » dans Tentacle : sa fiche Vigie, sans le chercher à la main
- **Un titre que vous demandez quitte vos recommandations Tentacle**, pour vous seul, sans peser sur votre profil de goût — que la demande parte de Tentacle ou de Vigie
### EN
- **A title missing from the library opens straight in the catalog** from "Refine" in Tentacle: its Vigie page, no manual search
- **A title you request leaves your Tentacle recommendations**, for you only, without affecting your taste profile — whether the request comes from Tentacle or from Vigie

## [1.23.0]
### FR
- **Les boutons principaux des vitrines aux couleurs de Tentacle** : « Regarder » et « Demander » prennent le dégradé violet → rose, comme les bannières de l'application, avec un texte qui reste lisible
### EN
- **Showcase main buttons in Tentacle colors**: "Watch" and "Request" take the purple → pink gradient, like the app's banners, with text that stays readable

## [1.22.0]
### FR
- **Sur la TV, « Mes demandes » ne montre plus que ce qui a été demandé depuis une TV** : chaque demande garde désormais d'où elle part. Sur le web, le mobile et dans Vigie, la liste reste complète
- L'état d'un titre (en attente, en cours, disponible) reste le même partout, quel que soit l'endroit d'où il a été demandé
### EN
- **On TV, "My requests" now only shows what was requested from a TV**: each request now remembers where it came from. On web, mobile and in Vigie, the list stays complete
- A title's state (pending, in progress, available) stays the same everywhere, wherever it was requested from

## [1.21.0]
### FR
- **Prêt pour la nouvelle app Apple TV de Tentacle** (avec Tentacle Server 1.22.2 ou plus récent) : chacun y voit ses demandes en cours — en attente, en cours avec leur avancement en direct, mise en bibliothèque, bloquée — et peut demander d'un geste un titre absent (le film d'une saga, un résultat de recherche), en choisissant les saisons d'une série
- **Les saisons manquantes se demandent depuis la recherche de Tentacle** : une série présente seulement en partie dans la bibliothèque propose ses autres saisons — sur le web dès Tentacle Server 1.22.2, puis sur le bureau, le mobile et l'Apple TV avec leurs prochaines versions
- **Dans Vigie aussi** : sur une série incomplète, « Demander d'autres saisons » suit « Regarder », au survol comme dans la feuille de l'appui long ; les saisons déjà présentes sont verrouillées dans le choix
- Un compte bloqué dans Vigie (Administration › Utilisateurs) ne voit aucune de ces fonctions dans Tentacle
### EN
- **Ready for Tentacle's new Apple TV app** (with Tentacle Server 1.22.2 or newer): everyone sees their pending requests there — pending, in progress with live progress, being added to the library, blocked — and can request a missing title in one gesture (a movie from a collection, a search result), picking a series' seasons
- **Missing seasons can be requested from Tentacle's search**: a series that is only partly in the library offers its other seasons — on the web from Tentacle Server 1.22.2, then on desktop, mobile and Apple TV with their next versions
- **In Vigie too**: on an incomplete series, "Request more seasons" follows "Watch", on hover as in the long-press sheet; the seasons you already have are locked in the picker
- An account blocked in Vigie (Administration › Users) sees none of these features in Tentacle

## [1.20.0]
### FR
- **Sur iPhone et iPad, Vigie défile enfin comme le reste de l'application** : la page s'arrêtait presque net au lâcher du doigt — un même geste y parcourait cinq fois moins de chemin qu'ailleurs. Elle garde désormais l'élan et le rebond natifs, dans toutes ses vues, recherche et catalogue compris
- **« Voir la série » et « Regarder le film » mènent sans attendre à la bibliothèque, sur Android comme sur iOS** : la fiche s'ouvre sur l'élément Jellyfin que Jellyseerr connaît déjà. Quand le titre reste introuvable, un message le dit au lieu d'un bouton qui ne fait rien
- **Les épisodes spéciaux se demandent** quand Jellyseerr l'autorise (Paramètres › Général) : « Épisodes spéciaux » apparaît après les saisons, dans la fiche comme dans la demande rapide
- **Nouvelle option : autoriser la demande de contenu masqué** (réglages de Vigie, section Demandes). Allumée, un titre que Jellyseerr masque (liste de blocage, mots-clés bloqués) se demande comme un autre : Vigie le retire de la liste de blocage juste avant d'envoyer la demande. Éteinte, la demande n'est pas proposée et la fiche le dit
- Les rangées d'affiches restent fluides pendant qu'on les fait glisser
- Un titre masqué ou supprimé n'affiche plus « Regarder »
### EN
- **On iPhone and iPad, Vigie finally scrolls like the rest of the app**: the page stopped almost dead when the finger lifted — the same gesture travelled five times less than elsewhere. It now keeps the native momentum and bounce, in every view, search and catalogue included
- **"Go to series" and "Watch movie" lead straight to the library, on Android as on iOS**: the page opens on the Jellyfin item Jellyseerr already knows. When the title can't be found, a message says so instead of a button that does nothing
- **Special episodes can be requested** when Jellyseerr allows it (Settings › General): "Specials" shows up after the seasons, on the title page and in the quick request
- **New option: allow requesting hidden content** (Vigie settings, Requests section). On, a title Jellyseerr hides (blocklist, blocked keywords) is requested like any other: Vigie removes it from the blocklist right before sending the request. Off, the request isn't offered and the title page says so
- Poster rows stay smooth while you swipe them
- A hidden or deleted title no longer shows "Watch"

## [1.19.1]
### FR
- **Vigie parle de nouveau à Jellyfin 12** : depuis la mise à jour de Jellyfin, la page d'administration affichait « Jellyfin injoignable … a répondu 401 », la synchro des comptes ne voyait plus Jellyfin, et les affiches perdaient en silence « dans la bibliothèque », « vu », « Ma liste » et le favori
- **Sécurité** : le relais vers Jellyseerr ne laisse plus passer que la lecture du catalogue. Tout compte connecté pouvait jusqu'ici atteindre des réglages et des actions réservés à l'administration, clés d'API comprises. Mettez à jour sans attendre
- **Prêt pour Jellyseerr / Seerr 3.5** : retirer une partie des saisons d'une série n'échoue plus en boucle, et la réattribution des demandes ne risque plus d'en perdre une
- **« Disponible sur » s'affiche enfin** sur la fiche d'un titre, avec les plateformes de votre pays
- **Le tri par titre des séries et des animés trie vraiment** : il restait dans l'ordre de popularité
- **En anglais, le calendrier et ses plateformes ne sont plus vides** : la langue « en » partait comme un pays
- Une demande dont toutes les saisons étaient déjà demandées ne reste plus « envoyée » pour toujours
### EN
- **Vigie talks to Jellyfin 12 again**: since the Jellyfin update, the admin page showed "Jellyfin unreachable … answered 401", account sync no longer saw Jellyfin, and posters silently lost "in library", "watched", "My list" and favorite
- **Security**: the Jellyseerr relay now only lets catalogue reads through. Until now any signed-in account could reach settings and actions reserved to administrators, API keys included. Update right away
- **Ready for Jellyseerr / Seerr 3.5**: removing some seasons of a series no longer fails in a loop, and reassigning requests can no longer lose one
- **"Available on" finally shows** on a title page, with your country's platforms
- **Sorting series and anime by title really sorts**: it stayed in popularity order
- **In English, the calendar and its platforms are no longer empty**: the "en" language was sent as a country
- A request whose seasons were all already requested no longer stays "sent" forever

## [1.19.0]
### FR
- **Vos titres se demandent depuis les cartes de Tentacle** : dans la recherche, les filmographies, les sagas et les recommandations, un titre absent de la bibliothèque dit où il en est (Demandé, En partie, Disponible, Masqué) et offre « Demander » en tête de ses actions. Un film part d'un geste, avec les mêmes contrôles que sur Vigie (droits, quota, doublons) ; une série ouvre le choix de ses saisons. Il faut le serveur Tentacle 1.22.0
- **Le même survol que les cartes de Tentacle** sur les affiches de Vigie : « Demander » ou « Choisir les saisons » en tête du plateau, plus de gros bouton au centre ; puis la note en étoiles, Ma liste et « J'aime ». Pour un titre absent, Ma liste et le cœur sont posés dès son arrivée, et vos recommandations comptent le « J'aime » tout de suite. Au doigt, l'appui long ouvre les mêmes gestes en feuille
- **La saga complète sur la fiche d'un film de Tentacle** : les volets que la bibliothèque n'a pas s'y rangent à leur place, avec leur état (Demandé, À venir, Pas sur le serveur), et ouvrent leur fiche Vigie
- **Vigie se branche depuis la vue d'ensemble de Tentacle** : l'adresse de Jellyseerr (ou Overseerr) et sa clé dans un simple formulaire ; la connexion est testée, puis Vigie s'active tout seul
- **Une affiche survolée s'ouvre de nouveau au clic** : le calque du survol avalait le clic
- **L'appui long ne demande plus un titre tout seul** : le relâcher du doigt pouvait toucher « Demander » dans la feuille qui venait de s'ouvrir
- Sur une affiche étroite, les boutons du plateau se resserrent au lieu de déborder
### EN
- **Request titles from Tentacle's cards**: in search, filmographies, sagas and recommendations, a title missing from the library tells where it stands (Requested, Partial, Available, Hidden) and offers "Request" first among its actions. A movie goes out in one gesture, with the same checks as in Vigie (rights, quota, duplicates); a series opens its season picker. Requires Tentacle server 1.22.0
- **The same hover as Tentacle's cards** on Vigie posters: "Request" or "Pick seasons" leading the tray, no more big button in the center; then the star rating, My list and "Like". For a missing title, My list and the heart are set as soon as it arrives, and your recommendations count the "Like" right away. On touch, a long press opens the same gestures in a sheet
- **The whole saga on a Tentacle movie page**: the installments the library lacks take their place, with their state (Requested, Upcoming, Not on the server), and open their Vigie page
- **Vigie connects from Tentacle's overview**: the Jellyseerr (or Overseerr) address and its key in a simple form; the connection is tested, then Vigie turns itself on
- **A hovered poster opens again on click**: the hover layer swallowed the click
- **A long press no longer requests a title by itself**: lifting the finger could hit "Request" in the sheet that had just opened
- On a narrow poster, the tray buttons tighten instead of overflowing

## [1.18.0]
### FR
- **Chaque affiche dit où vous en êtes** : une plaque discrète en haut de l'affiche indique ce qui est déjà dans votre bibliothèque, déjà vu, dans Ma liste ou aimé, et votre propre note remplace celle de TMDB quand vous en avez donné une. Le meilleur résultat et l'en-tête de la fiche l'écrivent en toutes lettres
- **Un titre masqué que vous cherchez s'affiche** : la recherche ne cache plus un contenu que vous demandez explicitement. Il apparaît, marqué comme masqué, et « Masquer à nouveau » le retire d'un geste. Découvrir et les rangées restent filtrées comme avant
- **Un seul retour pour sortir d'une chaîne de fiches** : ouvrir un titre semblable, puis un autre, puis un autre remplace la fiche au lieu de les empiler ; un retour ramène à la page de départ
- **La saga entière sur la fiche d'un film** : tous les volets de la collection (Twilight, Harry Potter…), dans l'ordre, avec ce qui est déjà sur le serveur
- **La filmographie commence par le bon métier** : ouverte depuis un réalisateur, elle montre d'abord ses réalisations ; depuis un compositeur, ses musiques. Les métiers sont traduits (« Musique », « Scénario »)
### EN
- **Every poster tells you where you stand**: a discreet plate at the top of the poster shows what is already in your library, already watched, in My list or liked, and your own rating replaces TMDB's when you gave one. The top result and the detail header spell it out
- **A hidden title you search for shows up**: search no longer hides something you explicitly look for. It appears, marked as hidden, and "Hide again" removes it in one tap. Discover and the rows stay filtered as before
- **One back to leave a chain of titles**: opening a similar title, then another, then another replaces the page instead of stacking them; one back returns to where you started
- **The whole saga on a movie page**: every entry of the collection (Twilight, Harry Potter…), in order, with what is already on the server
- **Filmographies start with the right job**: opened from a director, they show their directing first; from a composer, their scores. Jobs are translated ("Music", "Screenplay")

## [1.17.0]
### FR
- **Les arrivées s'annoncent dès que Sonarr ou Radarr rangent le fichier.** « Est sorti sur Tentacle TV » n'attend plus Jellyseerr (le relais de sa file, son scan de Jellyfin, puis la synchro de Vigie) : un film rangé, une saison complète s'annoncent à la minute, une entrée dans la file dit « en route ». Chaque saison demandée s'annonce à son arrivée. Jellyseerr garde la parole sur la validation, les refus et les suppressions
- **Le nom de l'onglet se choisit**, en français et en anglais, avec l'aperçu de l'onglet et des suggestions (« Demander », « Ajouter »…). Aucune mise à jour de Tentacle n'est nécessaire : les applications le prennent à leur prochain rafraîchissement ; sur téléphone, l'onglet porte le nom français
- **Une synchro des comptes qui suit vraiment Jellyfin et Jellyseerr** : comptes ajoutés, renommés, désactivés, supprimés d'un côté ou de l'autre. Un lien vers un compte Jellyseerr supprimé est retiré — une demande ne part plus au nom d'un compte disparu —, et un compte recréé dans Jellyfin sous le même nom reprend son ancien compte Jellyseerr. Elle passe seule toutes les demi-heures ; ce qui détruit (supprimer un compte Jellyseerr, oublier un compte qui a encore des demandes) reste une décision, proposée dans « À vérifier »
- **Une page d'administration refaite** : des réglages en liste qui s'enregistrent d'eux-mêmes ; la connexion testée avant d'être enregistrée, clé comprise, avec l'état de Sonarr, de Radarr et de la connexion de Jellyseerr à Jellyfin ; les comptes avec leur photo, leur lien Jellyseerr et une fiche chacun ; les profils de qualité en cartes, chacun édité dans sa fenêtre. Les confirmations et les messages s'affichent enfin
- **La synchro retrouve les comptes Jellyfin** sur les serveurs configurés par l'assistant de Tentacle : elle cherchait l'adresse et la clé de Jellyfin dans l'environnement, où Tentacle ne les met plus
- **« Approuver automatiquement » et la limite par défaut s'appliquent enfin** : l'une valide dès l'envoi la demande d'un compte sans droit d'approbation dans Jellyseerr, l'autre vaut pour les comptes sans limite propre (0 : aucune). Les deux étaient enregistrées sans effet
- **Au téléphone, la vitrine de Découvrir est une carte** qui montre l'affiche du titre, au lieu d'une image large recadrée de bord à bord
### EN
- **Arrivals are announced as soon as Sonarr or Radarr file them away.** "Now on Tentacle TV" no longer waits for Jellyseerr (its queue relay, its Jellyfin scan, then Vigie's sync): a filed movie or a complete season is announced within the minute, and a queue entry reads "on its way". Each requested season is announced when it arrives. Jellyseerr still has the final word on approvals, declines and deletions
- **The tab name is yours to choose**, in French and English, with a preview of the tab and suggestions ("Request", "Add"…). No Tentacle update needed: apps pick it up on their next refresh; on phones, the tab uses the French name
- **An account sync that truly follows Jellyfin and Jellyseerr**: accounts added, renamed, disabled, removed on either side. A link to a deleted Jellyseerr account is cleared — requests no longer go out under a vanished account — and an account recreated in Jellyfin under the same name takes back its old Jellyseerr account. It runs on its own every half hour; anything destructive (deleting a Jellyseerr account, forgetting an account that still has requests) stays a decision, offered under "To review"
- **A redesigned admin page**: settings as a list that save on their own; the connection tested before it is saved, key included, with the status of Sonarr, Radarr and Jellyseerr's link to Jellyfin; accounts with their photo, their Jellyseerr link and a sheet each; quality profiles as cards, each edited in its own window. Confirmations and messages finally show up
- **The sync finds Jellyfin accounts again** on servers set up with Tentacle's wizard: it looked for Jellyfin's address and key in the environment, where Tentacle no longer puts them
- **"Approve automatically" and the default limit finally apply**: the first approves, as soon as it is sent, a request from an account without approval rights in Jellyseerr; the second covers accounts without their own limit (0: none). Both were saved without any effect
- **On phones, the Discover showcase is a card** showing the title's poster, instead of a wide image cropped edge to edge

## [1.16.0]
### FR
- **Au téléphone, Vigie se parcourt au pouce.** L'en-tête se fait compact et le contenu commence bien plus haut ; les onglets restent accrochés en haut de l'écran, et une loupe y apparaît dès que le champ de recherche a défilé. Toucher l'onglet ouvert remonte en haut de sa page
- **Catalogue** : au téléphone, une seule rangée accrochée sous les onglets — le type, et les filtres (le tri est en tête du panneau). Un filtre actif se retire d'un toucher sur toute sa pastille
- **Un bouton pour revenir en haut** apparaît après un long défilement, au Catalogue comme dans les autres vues
- **Changer d'onglet remet ses réglages par défaut** : revenir au Catalogue après un détour par Mes demandes le rouvre sur « Tous », et de même pour les filtres des demandes et la vue du calendrier
- **Calendrier** : au téléphone, le mois se lit comme le Calendrier d'iOS — des points pour chaque jour qui a des sorties, et la liste du jour touché juste dessous
- **Mes demandes** : deux rangées d'outils au lieu de trois ; « Regarder » ou « Réessayer » reste à portée sur chaque demande ; la dernière erreur se lit en entier, sans infobulle ; déplier une saison en cours ne rouvre plus la fiche
- **Retirer une demande « À vérifier » sans rien toucher d'autre** : une demande en échec quitte la liste, sans supprimer de fichier ni rien changer dans Jellyfin, Sonarr ou Radarr
- **Les panneaux se referment en les tirant vers le bas**, et ils sont pleins : la page ne transparaît plus dessous. Les confirmations (saisons à supprimer ou à redemander, redemande groupée) deviennent des panneaux, avec des boutons à la taille du doigt
- Dans la prochaine version de l'application mobile Tentacle, la barre d'onglets s'efface quand un panneau s'ouvre, et les liens (YouTube…) s'ouvrent hors de l'application
- La recherche ne corrige plus « Dune » en « D'une », et le clavier se range quand on lance la recherche ou qu'on ouvre une fiche
- Plus de titre de rangée tronqué par son lien, des notifications pleine largeur au téléphone, des onglets de filmographie à la taille du doigt
### EN
- **On a phone, Vigie is easy to reach with your thumb.** The header is compact and the content starts much higher; the tabs stay pinned at the top of the screen, and a magnifier shows up in them once the search field has scrolled away. Tapping the open tab scrolls back to its top
- **Catalog**: on a phone, a single row pinned under the tabs — the type, and the filters (sorting sits at the top of the panel). An active filter is removed with one tap anywhere on its chip
- **A back-to-top button** shows up after a long scroll, in the Catalog as in the other views
- **Switching tabs restores their defaults**: going back to the Catalog after a detour through My requests reopens it on "All", and the same goes for request filters and the calendar view
- **Calendar**: on a phone, the month reads like the iOS Calendar — dots on each day with releases, and the tapped day's list right below
- **My requests**: two rows of tools instead of three; "Watch" or "Retry" stays within reach on every request; the last error reads in full, no tooltip needed; expanding a season in progress no longer reopens the detail page
- **Remove a request "to check" without touching anything else**: a failed request leaves the list without deleting any file or changing anything in Jellyfin, Sonarr or Radarr
- **Panels close when you pull them down**, and they are solid: the page no longer shows through. Confirmations (seasons to remove or request again, bulk retry) become panels, with finger-sized buttons
- In the next release of the Tentacle mobile app, the tab bar steps aside when a panel opens, and links (YouTube…) open outside the app
- Search no longer corrects "Dune" into "D'une", and the keyboard goes away when you search or open a title
- Row titles are no longer cut off by their link, notifications span the phone's width, and filmography tabs are finger-sized

## [1.15.1]
### FR
- **Mes demandes suivent Sonarr et Radarr en direct** : l'avancement réel, comme dans la file du serveur, puis « En cours d'importation » dès que le fichier est complet, et « Disponible » dès qu'il est rangé — sans plus attendre que Jellyseerr le constate. Ce nouvel état se lit aussi sur les affiches, la fiche et le calendrier
- **Une série demandée en partie ne se dit plus demandée en entier** : sur la fiche, seules les saisons réellement demandées portent « Demandé », comme chez Jellyseerr ; les autres restent libres et se cochent pour une demande
- **Un film déjà demandé ne propose plus « Demander quand même »** : sa fiche n'affiche que son état, y compris après « Marquer comme… › Demandée » et tant que la demande attend dans la file de Vigie
- **« Films » ne montre plus de séries** : dans le Catalogue, passer d'un type à l'autre rangeait parfois des titres du nouveau type sous l'ancien — de retour sur « Films », des séries s'y glissaient (et inversement). La grille du nouveau type charge aussi plus vite
### EN
- **My requests follow Sonarr and Radarr live**: real progress, as in the server queue, then "Importing" as soon as the file is complete, and "Available" as soon as it is in the library — no more waiting for Jellyseerr to notice. The new state also shows on posters, the detail page and the calendar
- **A partly requested series no longer shows every season as requested**: on the detail page, only the seasons actually requested read "Requested", as in Jellyseerr; the others stay free and can be ticked for a request
- **An already requested movie no longer offers "Request anyway"**: its detail page shows only its state, including after "Mark as… › Requested" and while the request is still waiting in Vigie's queue
- **"Movies" no longer shows series**: in the Catalog, switching types sometimes filed titles of the new type under the old one — back on "Movies", series slipped in (and vice versa). The new type's grid also loads faster

## [1.15.0]
### FR
- **Vigie tient en un seul onglet.** Découvrir, Mes demandes et Calendrier sont réunis sous la barre de recherche ; chaque vue garde sa position quand on passe de l'une à l'autre, et les anciens liens (/requests, /releases) ouvrent le bon onglet
- **Une recherche instantanée.** Les résultats s'affichent pendant la frappe et se complètent sans rien bousculer ; les fautes sont corrigées (« interstelar » → Interstellar, avec « Rechercher quand même » pour garder la saisie), les titres en romaji trouvent leur œuvre (« shingeki no kyojin »), et genres, plateformes et personnes répondent aussi
- **Chercher depuis Tentacle.** La barre de recherche globale et celle des bibliothèques proposent aussi ce qui n'est pas encore sur le serveur (« Pas encore sur le serveur · via Vigie »). Nécessite la prochaine version du serveur Tentacle ; sur un serveur plus ancien, rien ne change
- **Cinq états, une couleur chacun, partout.** Demandé, en route (avec son avancement), bloqué, disponible, en partie : chaque affiche le dit dans un bandeau que l'image ne peut pas avaler. Ce qui n'avance plus est « bloqué », **jamais** « en échec » — et la demande n'est plus supprimée puis recréée pour autant
- **« En partie » dit ce qui manque** : « Il manque 1 saison », « Il manque des épisodes de la saison 4 » — sous les affiches, sur la fiche, dans la recherche et dans Mes demandes, où ces demandes ont leur section et leur filtre. Une demande parle de SES saisons : la saison 1 en partie là et la 2 arrivée font une demande « en partie », la saison 2 seule une demande « disponible »
- **Chaque épisode a son état**, dans le calendrier (Re:Zero S4E18 « Disponible », S4E19 « Demandé ») comme dans les saisons de la fiche — même quand TMDB et Sonarr ne numérotent pas pareil
- **Par où le titre est sorti**, sous chaque affiche : au cinéma, en streaming, en Blu-ray, bientôt, ou « potentiellement disponible »
- **Un onglet Catalogue** : toute la base à portée de main, films et séries mêlés (« Tous », par défaut) ou par type. « Tout voir », genres et plateformes y mènent, filtrés, sous un titre qui suit le type choisi ; des filtres avancés plus nets, au pouce comme à la souris
- **Demande rapide** : au survol d'une affiche, « + » demande un film d'un geste, ou ouvre les saisons encore libres d'une série pour les ajouter d'un coup
- **Une fiche refaite** : l'état de chaque saison et de chaque épisode, le prochain épisode avec son état (et sa vraie saison), où regarder, les sorties et la fiche en colonne
- **Mes demandes** : en mode sélection, toute la ligne sélectionne ; la date d'une prochaine sortie ouvre sa semaine au calendrier
- **La filmographie d'un acteur, dans la recherche de Tentacle**, montre aussi ce qui n'est pas sur le serveur — seulement quand Vigie est installé et actif. Nécessite la prochaine version du serveur Tentacle
- Au téléphone, les panneaux ne passent plus sous la barre de navigation ; changer d'onglet ramène en haut de sa page
- **Découvrir** : une affiche à la une, vos demandes en cours (ou « Comment ça marche » pour commencer), les sorties de la semaine, des rangées, des raccourcis par plateforme et par genre. « Tout voir » ouvre une grille qui défile sans à-coups et où l'on peut sauter loin dans le catalogue sans tout charger
- **Mes demandes** : une phrase dit où en est chaque demande, avec l'avancement réel et la prochaine sortie ; filtres, sélection multiple, actions regroupées derrière « ⋯ »
- **Calendrier** : la semaine par défaut, la liste et le mois ; mes demandes, tout le serveur ou toutes les sorties
- **La fiche** : « Demander » visible sans défiler, la filmographie d'un acteur depuis le casting, les fiches qui s'empilent (« retour » ramène à la précédente) ; Échap ferme un panneau à la fois
- Au téléphone, les trois onglets tiennent sur la largeur de l'écran
### EN
- **Vigie fits in a single tab.** Discover, My requests and Calendar sit together under the search bar; each view keeps its position when you switch, and the old links (/requests, /releases) open the right tab
- **Instant search.** Results show up while you type and complete without shuffling; typos are fixed ("interstelar" → Interstellar, with "Search for … instead" to keep what you typed), romaji titles find their show ("shingeki no kyojin"), and genres, platforms and people answer too
- **Search from Tentacle.** The global search bar and the library search also offer what isn't on the server yet ("Not on the server yet · via Vigie"). Requires the next Tentacle server release; on an older server, nothing changes
- **Five states, one color each, everywhere.** Requested, on its way (with its progress), stuck, available, partial: every poster says it in a band the artwork can't swallow. What stopped moving is "stuck", **never** "failed" — and the request is no longer deleted and recreated because of it
- **"Partial" says what's missing**: "1 season missing", "Missing episodes of season 4" — under posters, on the detail sheet, in search and in My requests, where such requests get their own section and filter. A request speaks of ITS seasons: season 1 partly here and season 2 arrived make a "partial" request, season 2 alone an "available" one
- **Every episode has its state**, in the calendar (Re:Zero S4E18 "Available", S4E19 "Requested") as in the detail's seasons — even when TMDB and Sonarr number them differently
- **How the title came out**, under every poster: in theaters, streaming, on Blu-ray, soon, or "possibly available"
- **A Catalog tab**: the whole database at hand, movies and shows mixed ("All", by default) or by type. "See all", genres and platforms lead there, filtered, under a title that follows the chosen type; sharper advanced filters, for thumbs and mice alike
- **Quick request**: hovering a poster, "+" requests a movie in one move, or opens a show's free seasons to add them at once
- **A redesigned detail sheet**: each season's and each episode's state, the next episode with its state (and its real season), where to watch, releases and facts in a side column
- **My requests**: in selection mode, the whole row selects; the date of an upcoming release opens its week in the calendar
- **An actor's filmography, in Tentacle's search**, also shows what isn't on the server — only when Vigie is installed and enabled. Requires the next Tentacle server release
- On phones, panels no longer slide under the navigation bar; switching tabs brings you back to the top of the page
- **Discover**: a featured title, your requests in progress (or "How it works" to get started), this week's releases, rows, platform and genre shortcuts. "See all" opens a grid that scrolls smoothly and lets you jump far into the catalog without loading everything
- **My requests**: one sentence tells where each request stands, with real progress and the next release; filters, multi-select, actions grouped behind "⋯"
- **Calendar**: the week by default, list and month; my requests, the whole server or every release
- **The detail sheet**: "Request" visible without scrolling, an actor's filmography from the cast, stacked sheets ("back" returns to the previous one); Escape closes one panel at a time
- On phones, the three tabs fit the screen width

## [1.14.5]
### FR
- **Une demande supprimée dans Jellyseerr reste supprimée.** Le plugin la classait « en échec » et l'auto-retry la recréait quelques minutes plus tard : la saison qu'on venait de libérer réapparaissait « Demandée ». Elle est désormais close côté plugin — ni nouvelle tentative, ni verrou de saison
- **Les affiches de la première rangée du Catalogue s'affichent** quand la fiche s'ouvre à l'arrivée (`?media=…`) : les cartes montées pendant que la fiche couvrait la grille ne recevaient jamais leur verdict de visibilité
- **Une saison dont les données ont été supprimées dans Jellyseerr redevient libre** dans la fiche : elle quitte la demande locale (qui se ferme s'il n'en reste aucune), la fiche ne la compte plus « demandée », et elle relit l'état Jellyseerr à chaque ouverture au lieu de le garder un jour en cache. Agir sur une demande disparue de Jellyseerr le dit clairement et rafraîchit la liste
### EN
- **A request deleted in Jellyseerr stays deleted.** The plugin filed it as "failed" and the auto-retry recreated it minutes later: the season you had just freed showed up as "Requested" again. It is now closed on the plugin side — no retry, no season lock
- **First-row posters in the Catalog show up** when the detail opens on arrival (`?media=…`): cards mounted while the detail covered the grid never received their visibility verdict
- **A season whose data was deleted in Jellyseerr becomes free again** in the detail: it leaves the local request (which closes when none remains), the detail no longer counts it as requested, and it re-reads the Jellyseerr state on every opening instead of caching it for a day. Acting on a request gone from Jellyseerr says so clearly and refreshes the list

## [1.14.3]
### FR
- **La fiche s'ouvre à l'arrivée.** Un lien `?media=movie:123` (ou `tv:456`) sur la page Découvrir ouvre directement le détail du titre — c'est la porte d'entrée des recommandations de Tentacle (« Voir dans le catalogue »). Point d'entrée uniquement : fermer la fiche ne la rouvre pas
- **Une fiche ouverte par lien se complète toute seule** : titre, année et images sont tirés du détail chargé — plus jamais de carte sans nom ni affiche
- Nécessite un hôte Tentacle ≥ 1.16 pour transmettre le lien (`__tentacle_env.query`) ; sur un hôte plus ancien, rien ne change

### EN
- **The details open on arrival.** A `?media=movie:123` (or `tv:456`) link on the Discover page opens the title's details directly — the landing door for Tentacle's recommendations ("View in catalog"). Entry point only: closing the details does not reopen them
- **A link-opened card completes itself**: title, year and artwork are pulled from the loaded detail — never again a card with no name or poster
- Requires a Tentacle host ≥ 1.16 to pass the link through (`__tentacle_env.query`); on an older host, nothing changes

## [1.14.2]
### FR
- **Une panne n'est plus jamais confondue avec « rien à signaler ».** Quand une des sources du calendrier (Jellyseerr/TMDB, Sonarr) ne répondait pas — réseau pas encore prêt juste après un redémarrage, service momentanément indisponible — le plugin pouvait retenir un calendrier maigre comme s'il était complet, pendant six heures, sans bandeau ni nouvelle tentative
- Désormais : un échec n'est **jamais mis en cache comme un succès**, la dernière bonne réponse connue continue d'être servie, le calendrier se déclare **incomplet** (bandeau « Construction du calendrier en cours… ») et la reconstruction se relance chaque minute jusqu'à ce que tout réponde
- Une instance **sans Sonarr** reste parfaitement normale : « pas de Sonarr configuré » est un vrai « rien à signaler » — seul « Sonarr configuré mais muet » compte comme une panne (et n'est plus masqué dix minutes par le cache de configuration)
- Le sélecteur de plateformes et les heures de diffusion ne peuvent plus retenir un résultat vide pendant des heures après une panne passagère
### EN
- **An outage can no longer be mistaken for "nothing to report".** When one of the calendar's sources (Jellyseerr/TMDB, Sonarr) failed to answer — network not ready right after a restart, service briefly down — the plugin could cache a thin calendar as if it were complete, for six hours, with no banner and no retry
- Now: a failure is **never cached as a success**, the last known good answer keeps being served, the calendar declares itself **incomplete** (the "Building the calendar…" banner shows) and rebuilds every minute until everything answers
- Instances **without Sonarr** stay perfectly normal: "no Sonarr configured" is a genuine "nothing to report" — only "configured but silent" counts as an outage (and is no longer hidden for ten minutes by the settings cache)
- The platform picker and episode air times can no longer hold an empty result for hours after a transient failure

## [1.14.1]
### FR
- **La page Sorties devient « Calendrier »**, et ses onglets disent enfin ce qu'ils montrent : **« Mes demandes »** (avec « Toutes mes demandes » / « Toutes les demandes ») et **« Toutes les sorties »** — tous les calendriers de la période, contenus non demandés compris
- **Les jours passés de la semaine et du mois affichent leurs sorties.** Un samedi, le calendrier ne savait plus ce qui était sorti lundi : la fenêtre de données démarrait à aujourd'hui, et les séries n'avaient aucune source de dates passées. Le calendrier de Sonarr les fournit désormais, épisodes passés compris
- **La vue semaine de « Toutes les sorties » n'est plus vide** sans filtre : elle ne recevait que des premières diffusions et des sorties salle, rarement dans les sept jours. Les prochains épisodes des séries en cours y figurent maintenant d'office, plus besoin de cocher une plateforme pour voir quelque chose
- **Le calendrier général est construit une seule fois pour tout le serveur**, mis en cache six heures et rafraîchi en arrière-plan — préchauffé dès le démarrage : le premier visiteur ne paie plus la construction entière. « Mes demandes » est dérivé de ce même calendrier par filtrage, quasi instantané une fois chaud ; une demande toute fraîche reste visible immédiatement
- **Le premier chargement se voit** : squelette en forme de calendrier (plus de saut de mise en page), bandeau « Construction du calendrier en cours — les sorties s'ajoutent au fur et à mesure », et revenir sur la page se peint immédiatement grâce à la dernière réponse mémorisée dans le navigateur
- **Le filtre « Animés » fonctionne**, films d'animation compris — une fiche jamais évaluée n'éteint plus le filtre. Les plateformes **filtrent** en mode « Toutes les sorties » au lieu de remplacer le calendrier, et changer n'importe quel filtre ne recharge plus rien
- **« Semaine précédente » et « Mois précédent » gardent leur position** au lieu de revenir à la période courante ; la vue mois s'ouvre sur le mois courant (plus de saut au mois du premier titre) et gagne un bouton « Ce mois-ci »
- Une nouvelle demande apparaît immédiatement dans « Toutes les demandes » — le cache partagé n'était jamais purgé et pouvait retarder l'affichage d'un quart d'heure
- L'option de tri « Date » n'est plus étiquetée « Titre »
### EN
- **The Releases page is now “Calendar”**, with tabs that say what they show: **“My requests”** (with “All my requests” / “All requests”) and **“All releases”** — every calendar for the period, unrequested content included
- **Past days of the current week and month show their releases.** On a Saturday the calendar no longer knew what came out on Monday: the data window started at today, and series had no source of past dates. Sonarr's calendar now provides them, past episodes included
- **The week view of “All releases” is no longer empty** without filters: it only received premieres and theatrical dates, rarely within seven days. Next episodes of ongoing series now show up out of the box
- **The general calendar is built once for the whole server**, cached for six hours and refreshed in the background — warmed up at startup, so the first visitor no longer pays for the full build. “My requests” derives from that same calendar by filtering, near-instant once warm; a brand-new request still shows up immediately
- **The first load is visible**: a calendar-shaped skeleton (no more layout jump), a “Building the calendar” banner, and returning to the page paints instantly from the last response kept in the browser
- **The “Anime” filter works**, animated movies included. Platforms now **filter** in “All releases” instead of replacing the calendar, and changing any filter no longer refetches anything
- **“Previous week” and “Previous month” keep their position** instead of snapping back; the month view opens on the current month and gains a “This month” button
- A new request shows up immediately in “All requests” — the shared cache was never purged and could delay it by fifteen minutes
- The “Date” sort option is no longer labeled “Title”

## [1.14.0]
### FR
- **Le plugin s'appelle désormais Vigie.** Il n'est affilié ni à Jellyseerr ni à Overseerr : c'est un plugin indépendant qui se connecte à votre propre instance. La mention figure dans le README, sur la fiche de la marketplace et sur la page de configuration
- **Pages renommées** : « Découvrir » devient **Catalogue** (ce qui n'est pas encore dans votre bibliothèque et que vous pouvez demander), « Demandes » devient **Mes demandes** partout — le même écran portait jusqu'ici trois noms différents
- **Nouvelle page Sorties** : un vrai agenda, en vue **semaine** (sept jours, affiche et titre lisibles sans survol) ou **mois** (les titres s'affichent dans les cases, pas de simples pastilles). Deux modes — vos demandes en attente, ou tout ce qui sort — que l'on croise avec autant de plateformes qu'on veut (Crunchyroll, Netflix, Disney+, ADN, Canal+… 80 disponibles en France). Un titre peut être demandé directement depuis l'agenda
- **On voit où un titre est déjà regardable** : les logos des plateformes d'abonnement apparaissent sur les sorties et sur la fiche détaillée
- Une saison publiée d'un coup ne remplit plus la journée de dix lignes identiques : les épisodes se replient en « S5E1–E8 »
- Le plugin utilise enfin **la même police que Tentacle TV**. Il tournait en police système, ce qui le faisait détonner sur chaque écran
- Une cinquantaine d'états qui ne s'affichaient pas du tout — onglet actif, pilule sélectionnée, anneau de focus au clavier — sont réparés. Les boutons et pilules reprennent le style du reste de l'application
- **On sait enfin si un titre est vraiment sorti, et PAR OÙ.** Un film annoncé « 2026 » peut être au cinéma sans exister nulle part ailleurs. Le catalogue distingue maintenant les trois canaux — salle, en ligne, DVD/Blu-ray — et les affiche **ensemble** quand ils se cumulent : un film peut être encore à l'affiche et déjà pressé en Blu-ray, ce qui change tout pour une demande. La fiche ajoute une phrase sur ce qu'on peut raisonnablement espérer, sans jamais le promettre ni le chiffrer. Rien ne s'affiche quand il n'y a rien à signaler, et le mot « Disponible » reste réservé à votre bibliothèque
- Correctif : un film déjà sorti en Blu-ray n'affichait **rien du tout** — l'information la plus utile était précisément celle qui disparaissait
- **Les logos des plateformes apparaissent sur les cartes du catalogue**, à côté de l'année. Ils voyagent avec les dates de sortie : aucune requête supplémentaire, et la carte ne grandit pas
- **L'heure réelle de diffusion des épisodes**, quand Sonarr suit la série. TMDB ne donne que la date, et c'est celle du fuseau de la chaîne d'origine : un épisode annoncé le 14 août sortait en fait le 13 à 17 h 15 chez vous. La date était donc fausse d'un jour sur toutes les séries diffusées en Asie. Une série que Sonarr ne suit pas garde sa date seule — on n'invente pas d'heure
- **La progression d'une série se lit saison par saison** : une ligne par saison, dépliable jusqu'au détail des épisodes. Demander les saisons 1 et 2 et ne voir descendre que la 1 laissait croire que la seconde avait été oubliée ; elle apparaît maintenant « En attente »
- **« En cours de validation »** quand un téléchargement est terminé mais pas encore vérifié ni rangé. La demande restait affichée « En téléchargement », avec un temps restant figé à zéro, pendant que Jellyseerr affichait déjà autre chose
- **Onglet « Téléchargements du serveur » pour les administrateurs** : la file de Sonarr et Radarr en entier, y compris ce qui n'est pas passé par le plugin — ajouts manuels et demandes des autres comprises. Un service injoignable est signalé, plutôt que de laisser croire qu'il ne se passe rien
- Correctif : une série « partiellement disponible » n'affichait aucune barre de progression et n'était plus suivie, au moment précis où elle récupérait encore des épisodes
- **Progression réelle des téléchargements** : pourcentage, taille et temps restant remontés par Sonarr / Radarr, à la place de la barre d'étapes symbolique. La barre avance en continu entre deux rafraîchissements, sans requête supplémentaire, et rien n'est interrogé quand aucun téléchargement n'est en cours ou que l'onglet est en arrière-plan
- **Mes demandes s'ouvre en une fraction de seconde** au lieu de plusieurs dizaines de secondes. Les fiches (titres, affiches, dates) sont mémorisées durablement et survivent au redémarrage du serveur ; les statistiques arrivent avec la liste au lieu de la recharger une seconde fois ; l'expiration du cache ne fait plus attendre personne
- Le raccourci affiche **⌘K sur Mac** au lieu de « Ctrl+K », et fonctionne aussi sur Mes demandes qui n'en avait aucun
- Revenir sur une page du plugin la rouvre **en haut**
- Les pages du plugin peuvent être **retirées de la barre de navigation** (menu « Bibliothèques ») ; elles y sont par défaut
- **La barre de l'agenda tient sur une ligne** : elle empilait jusqu'à trois rangées, dont un mur de quarante pilules de plateformes qui repoussait le calendrier hors de l'écran. Les plateformes passent derrière un bouton « Filtres », le même que sur le catalogue
- **On peut suivre plusieurs plateformes à la fois.** Il fallait auparavant choisir « Par plateforme », puis UNE seule plateforme, en perdant au passage l'affichage de ses propres demandes. On coche maintenant Netflix ET Disney+ ET Crunchyroll, avec leur logo, et le filtre s'applique aussi bien à « Mes sorties » qu'à « Tout »
- Correctif : chaque sortie de l'agenda affichait les logos des plateformes **demandées** plutôt que les siennes. Inoffensif à une plateforme, faux dès qu'on en cochait plusieurs
- **« Mes sorties » propose « À venir » ou « Toutes les demandes »** : la page ne montrait que ce qui restait à arriver, et paraissait donc vide quand tout était là. « À venir » affiche désormais l'intégralité de vos demandes, et **« Toutes les demandes » montre celles de tous les utilisateurs du serveur** — sur une instance partagée, « qu'est-ce qui arrive bientôt ici ? » n'avait aucune réponse
- **Le catalogue ne clignote plus quand on le fait défiler.** Les pastilles et les logos s'éteignaient d'un coup sur tout l'écran à chaque page chargée, le temps d'un aller-retour, et les cartes rétrécissaient puis regrandissaient au passage. Les titres au-delà des premiers n'obtenaient d'ailleurs jamais leur pastille
- **Les cartes n'attendent plus pour s'afficher** : passé la première page, chacune restait invisible presque une seconde alors que son contenu était déjà chargé. Le défilement lui-même est nettement plus fluide — le plugin préchargeait deux pages à chaque fois sous une adresse que personne ne lisait, se faisant concurrence à lui-même, et gardait en mémoire vive toutes les cartes déjà parcourues, y compris hors écran
- **Le filtre plateformes du catalogue s'ouvre aux cent plateformes** de la région au lieu de onze écrites en dur, toujours en sélection multiple, avec recherche
- Les pages de catalogue sont désormais **mises en cache pour tout le monde** pendant cinq minutes : deux personnes qui appliquent le même filtre ne déclenchent plus qu'un seul aller-retour
- **Les filtres du catalogue sont rangés** : sept sections dépliées d'un coup deviennent des sections repliables, chacune avec le nombre de valeurs retenues et son propre « Effacer ». Le panneau parlait quatre langages de bouton différents, il n'en parle plus qu'un. Un bouton fixe en bas annonce combien de titres correspondent
- Correctif : une suppression par un utilisateur ne vidait plus seulement son propre cache mais celui de tout le monde
- **Le catalogue ne gonfle plus quand on le fait défiler longtemps.** Chaque affiche parcourue restait en mémoire jusqu'à la fin de la session, y compris des centaines d'écrans plus haut : vingt pages, c'étaient plusieurs centaines de mégaoctets retenus pour des images que personne ne regardait. Une affiche trop loin de l'écran est maintenant libérée, et récupérée bien avant de redevenir visible — le défilement, lui, ne change en rien
- Le diaporama en tête du catalogue **ne travaille plus quand il n'est pas à l'écran**. Il faisait tourner ses cinq grandes images de fond toutes les six secondes, indéfiniment, pendant qu'on parcourait la grille bien plus bas ou qu'on regardait un autre onglet
- Les vignettes de l'agenda et de Mes demandes **ne chargent plus des affiches cinq fois trop grandes** pour la place qu'elles occupent
- **« Toutes les demandes » montre enfin autre chose que les vôtres.** Trois défauts se cumulaient, et chacun rendait le suivant invisible : une fiche connue mais sans aucune date comptait comme acquise — c'est le cas de toutes celles amorcées depuis vos demandes, titre seul — la réponse tronquée qui en résultait était ensuite gardée un quart d'heure puis servie six heures de plus, et rien n'allait jamais chercher les demandes faites ailleurs que dans le plugin. La page se complète maintenant d'elle-même pendant qu'on la regarde
- **Les Sorties se trient et se filtrent** : par popularité, note ou titre, avec une note minimum et une langue originale — comme le catalogue, en gardant les critères qui ont un sens sur un agenda. Le tri s'applique à l'intérieur d'une journée : en vue mois, où une case n'affiche que les premières sorties, c'est lui qui décide de ce qu'on voit
- **Le type Animés arrive sur les Sorties.** Il ne se déduit pas du genre Animation, qui rangerait Pixar et les Simpson avec les productions japonaises
- **Le mode « Tout » ne noie plus vos demandes** : elles portent leur pastille au milieu des sorties de la région, et un bouton permet de n'afficher qu'elles
- **Le catalogue se filtre par canal de sortie** — au cinéma, en streaming, en Blu-ray
- Les réglages de l'agenda sont tous retenus d'une visite à l'autre ; le type de média était le seul à repartir de zéro
- Correctif : régler une note minimum et vider l'agenda annonçait « vous n'avez aucune demande à venir », ce qui était faux — c'était le filtre, pas l'absence de demandes
- **Une demande dont toutes les saisons demandées sont arrivées s'affiche « Disponible ».** Demander les saisons 1 et 2, les recevoir toutes les deux et lire encore « Partiellement disponible » : le badge parlait de la série entière — à qui il manque la saison 3 — pas de la demande, qui était satisfaite. Le compteur du bandeau, le suivi en direct et l'agenda disent maintenant la même chose que la carte
- **Sur mobile, la barre d'onglets ne mange plus le bas des panneaux.** Elle flotte au-dessus du plugin : le bouton « Appliquer » des filtres se retrouvait entièrement dessous, tout comme la fin de la fiche détaillée, la dernière option de « Marquer comme », les toasts et la barre de sélection multiple

### EN
- **The plugin is now called Vigie.** It is affiliated with neither Jellyseerr nor Overseerr: it is an independent plugin connecting to your own instance. Stated in the README, on the marketplace listing and on the settings page
- **Pages renamed**: "Discover" becomes **Catalog** (what is not yet in your library and can be requested), "Requests" becomes **My Requests** everywhere — the same screen used to carry three different names
- **New Releases page**: a real calendar, in **week** view (seven days, poster and title readable without hovering) or **month** view (titles show inside the cells, not just coloured dots). Two modes — your pending requests, or everything coming out — crossed with as many platforms as you like (Crunchyroll, Netflix, Disney+, ADN, Canal+… 80 available in France). Titles can be requested straight from the calendar
- **You can see where a title is already watchable**: subscription platform logos appear on releases and on the detail sheet
- A season dropped all at once no longer fills the day with ten identical rows: episodes collapse into "S5E1–E8"
- The plugin finally uses **the same font as Tentacle TV**. It was running on the system font, which made it stand out on every screen
- Around fifty states that simply did not render — active tab, selected pill, keyboard focus ring — are fixed. Buttons and pills now follow the rest of the app
- **You can finally tell whether a title is actually out, and WHERE.** A movie labelled "2026" may be in theaters and nowhere else. The catalog now tells the three channels apart — theaters, online, DVD/Blu-ray — and shows them **together** when they overlap: a film can still be on screens and already pressed on Blu-ray, which changes everything for a request. The detail sheet adds a line on what can reasonably be expected, without ever promising it or putting a number on it. Nothing is shown when there is nothing to report, and "Available" stays reserved for your library
- Fix: a movie already out on Blu-ray showed **nothing at all** — the single most useful piece of information was the one that disappeared
- **Platform logos now appear on catalog cards**, next to the year. They travel with the release dates: no extra request, and the card does not grow
- **Real air times for episodes**, when Sonarr tracks the series. TMDB only gives the date, and it is the one from the broadcaster's own time zone: an episode announced for August 14th actually aired on the 13th at 5:15 PM for you. The date was therefore a day off on every series airing in Asia. A series Sonarr does not track keeps its plain date — no air time is invented
- **Series progress now reads season by season**: one row per season, expandable down to individual episodes. Requesting seasons 1 and 2 and only seeing the first come down made it look like the second had been forgotten; it now shows as "Waiting"
- **"Validating"** when a download has finished but has not been checked and filed yet. The request used to stay on "Downloading", with a time left frozen at zero, while Jellyseerr already showed something else
- **"Server downloads" tab for administrators**: the whole Sonarr and Radarr queue, including what never went through the plugin — manual additions and other people's requests. An unreachable service is reported, rather than letting you believe nothing is happening
- Fix: a "partially available" series showed no progress bar and was no longer tracked, at the very moment it was still fetching episodes
- **Real download progress**: percentage, size and time left reported by Sonarr / Radarr, replacing the symbolic step bar. The bar advances smoothly between refreshes with no extra request, and nothing is polled when no download is running or the tab is in the background
- **My Requests opens in a fraction of a second** instead of tens of seconds. Metadata (titles, posters, dates) is stored durably and survives a server restart; stats come with the list instead of reloading it a second time; cache expiry no longer makes anyone wait
- The shortcut hint shows **⌘K on Mac** instead of "Ctrl+K", and now works on My Requests too
- Returning to a plugin page reopens it **at the top**
- Plugin pages can be **removed from the navigation bar** (Libraries menu); they are pinned by default
- **The calendar toolbar fits on one line**: it stacked up to three rows, including a wall of forty platform pills that pushed the calendar off screen. Platforms moved behind a "Filters" button, the same one as on the catalog
- **You can follow several platforms at once.** You previously had to pick "By platform", then ONE platform, losing your own requests from the view in the process. You can now tick Netflix AND Disney+ AND Crunchyroll, logos included, and the filter applies to "My releases" just as well as to "Everything"
- Fix: every calendar entry showed the logos of the **requested** platforms rather than its own. Harmless with one platform, wrong as soon as several were ticked
- **"My releases" now offers "Upcoming" or "All requests"**: the page only showed what was still to come, and therefore looked empty once everything had arrived. "Upcoming" now shows all of your requests, and **"All requests" shows those of every user on the server** — on a shared instance, "what is coming up here?" had no answer at all
- **The catalog no longer flickers while scrolling.** Pills and platform logos went dark across the whole screen on every page load, for the duration of a round trip, and cards shrank then grew back in the process. Titles past the first batch never got their pill at all
- **Cards no longer wait to show up**: past the first page, each one stayed invisible for nearly a second even though its content had already loaded. Scrolling itself is markedly smoother — the plugin was prefetching two pages every time under an address nobody ever read, competing with itself, and kept every card already scrolled past in memory, off-screen ones included
- **The catalog platform filter opens up to the region's hundred platforms** instead of eleven hard-coded ones, still multi-select, with search
- Catalog pages are now **cached for everyone** for five minutes: two people applying the same filter no longer trigger two round trips
- **Catalog filters are tidied up**: seven sections unfolded at once become collapsible ones, each showing how many values are selected and its own "Clear". The panel spoke four different button languages, now just one. A fixed button at the bottom states how many titles match
- Fix: one user deleting a request used to clear everyone's cache, not just their own
- **The catalog no longer bloats when scrolled for a long time.** Every poster scrolled past stayed in memory until the end of the session, including ones hundreds of screens above: twenty pages meant several hundred megabytes held for images nobody was looking at. A poster far enough from the screen is now released, and fetched back well before it becomes visible again — scrolling itself is unchanged
- The slideshow at the top of the catalog **no longer works while off-screen**. It kept cycling its five large background images every six seconds, indefinitely, while you browsed the grid far below or looked at another tab
- Thumbnails on the calendar and My Requests **no longer load posters five times larger** than the space they occupy
- **"All requests" finally shows more than your own.** Three flaws stacked up, each hiding the next: a title known but carrying no date at all counted as resolved — which is the case for every entry seeded from your requests, title only — the truncated response that followed was then kept for a quarter of an hour and served six hours beyond that, and nothing ever went looking for requests made outside the plugin. The page now fills itself in while you watch it
- **Releases can be sorted and filtered**: by popularity, rating or title, with a minimum rating and an original language — like the catalog, keeping only the criteria that make sense on a calendar. Sorting applies WITHIN a day: in month view, where a cell shows only the first few releases, it decides what you see at all
- **The Anime type comes to Releases.** It is not inferred from the Animation genre, which would file Pixar and the Simpsons alongside Japanese productions
- **"Everything" no longer drowns your requests**: they carry their badge among the region's releases, and a button shows them alone
- **The catalog can be filtered by release channel** — in theaters, streaming, Blu-ray
- Every calendar setting is now remembered between visits; the media type was the only one starting over each time
- Fix: setting a minimum rating and emptying the calendar announced "you have no upcoming requests", which was untrue — it was the filter, not a lack of requests
- **A request whose requested seasons have all arrived now reads "Available".** Requesting seasons 1 and 2, getting both, and still reading "Partially available": the badge described the whole series — which is still missing season 3 — not the request, which was fulfilled. The stats bar, live progress and calendar now agree with the card
- **On mobile, the tab bar no longer eats the bottom of panels.** It floats above the plugin: the filters' "Apply" button ended up entirely underneath it, as did the end of the detail sheet, the last "Mark as" option, toasts and the bulk selection bar

## [1.13.2]
### FR
- Thème clair 100 % lisible : le hero « Découvrir » garde une image vive avec texte blanc sur dégradé sombre (fini le titre invisible), les chips de statut, statistiques, boutons d'action et survols de cartes suivent désormais le thème avec un vrai contraste (« Partiellement dispo. » n'est plus jaune sur jaune)
- Le repli de thème du plugin gère désormais clair ET sombre (détection du schéma de l'hôte — web, desktop et mobile) et complète les tokens manquants sur mobile (surfaces, remplissages, statuts)
### EN
- Fully readable light theme: the Discover hero keeps vivid artwork with white text over a dark gradient (no more invisible title); status chips, statistics, action buttons and card hovers now follow the theme with proper contrast ("Partially available" is no longer yellow-on-yellow)
- The plugin's theme fallback now handles light AND dark (host scheme detection — web, desktop and mobile) and fills in missing tokens on mobile (surfaces, fills, statuses)

## [1.13.1]
### FR
- Demande de saison : une saison demandée apparaît **immédiatement** comme « Demandé » et ne peut plus être redemandée par erreur. Le verrou s'appuie désormais sur la file locale du plugin (et non sur Jellyseerr, qui accusait un décalage) : il tient dès le clic et survit au rafraîchissement de la page.
### EN
- Season request: a requested season now shows as “Requested” **immediately** and can no longer be re-requested by mistake. The lock now relies on the plugin's local queue (instead of Jellyseerr, which lagged behind): it holds from the moment you click and survives a page refresh.

## [1.13.0]
### FR
- Disponibilité par-saison : une demande de saison(s) est désormais considérée disponible dès que les saisons DEMANDÉES sont présentes, même si le reste de la série manque — fini les demandes bloquées en « partiellement disponible » sans notification.
- Notifications enrichies : « Saison N est sortie sur Tentacle TV » (accord grammatical film/série/saison), avec une notification dès qu'une partie des saisons demandées arrive (ex. 2/3 saisons) puis pour les suivantes.
- Réconciliation de disponibilité accélérée côté Jellyseerr (rafraîchissement de l'état par saison).
- Notifications épurées : Seer ne notifie plus qu'aux étapes utiles — en cours de téléchargement, sortie, et échec définitif. Fini les notifications « demande envoyée », « approuvée » et les tentatives automatiques (anti-spam).
- Anti-doublon : quand une demande devient disponible, une seule notification part (celle de Seer) — plus de doublon avec la notification « ajout bibliothèque » (nécessite le serveur ≥ 1.5.5).
- Notification même si déjà présent : demander un contenu déjà dans la bibliothèque envoie quand même la notification « disponible » (avant : silence).

### EN
- Per-season availability: a season request is now considered available as soon as the REQUESTED seasons are present, even if the rest of the series is missing — no more requests stuck as "partially available" with no notification.
- Richer notifications: "Season N is now on Tentacle TV", with a notification as soon as some of the requested seasons arrive (e.g. 2 of 3) and again for the following ones.
- Faster availability reconciliation on the Jellyseerr side (per-season status refresh).
- Streamlined notifications: Seer now only notifies at useful stages — downloading, released, and permanent failure. No more "request sent", "approved" or auto-retry notifications (anti-spam).
- Deduplication: when a request becomes available, only one notification is sent (Seer's) — no more duplicate with the "library added" notification (requires server ≥ 1.5.5).
- Notify even if already present: requesting content already in the library still sends the "available" notification (previously: silent).

## [1.12.0]
### FR
- Support complet du thème CLAIR : surfaces, textes, boutons et modales suivent désormais le thème de l'application (fini le texte blanc sur fond blanc).
- Boutons et champs branchés sur les tokens sémantiques de l'hôte (cohérence clair/sombre garantie).

### EN
- Full LIGHT theme support: surfaces, text, buttons and modals now follow the host app theme (no more white-on-white text).
- Buttons and inputs wired to the host semantic tokens (guaranteed light/dark consistency).
