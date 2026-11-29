# Publication du 29 novembre 2026

Publication autorisée par le propriétaire. Le commit 36039577e197659238e7a9fc855c7e3a61cda33b est publié et le domaine booking.bosphoras.com est actif, TLS vérifié, HTTP redirigé vers HTTPS. Production utilise NEXT_PUBLIC_NUITEE_WHITE_LABEL_ORIGIN=https://booking.bosphoras.com et NEXT_PUBLIC_NUITEE_CUSTOM_DOMAIN_VERIFIED=true. Les dix entrées localisées répondent 200, sans lien vers l’ancien domaine. La branche feature/travel-member-entry-20261129 et son commit b861ec0 sont conservés.

## Correction après publication
GET /help-center renvoie 404 sur le domaine personnalisé, malgré le lien exposé par Nuitée. Le lien Centre d’aide redondant est retiré du bloc qui présente déjà vip.support@nuitee.com et les numéros vérifiés. Les métadonnées de support renvoient vers https://www.bosphoras.com/voyages, page publique qui contient l’assistance ; le pied de page historique ajoute #assistance-reservation. Les contrôles de sécurité existants interdisant les fragments dans les métadonnées sont conservés. Aucun chemin fournisseur alternatif n’est inventé.

Newsletter, campagnes, SSO et URLs de connexion/inscription non démontrées restent désactivés/non configurés. Logo original conservé ; SVG animé exact absent. reviewBy=2026-12-02T00:00:00Z est conservé : nouvelle preuve commerciale toujours nécessaire avant cette date. Les états finaux du compte rendu historique ci-dessous précèdent cette autorisation de publication.

---

# Bosphoras Travel — member entry and marketing integration

Initial preview: direct account-area entry to the existing verified supplier home with localized language and currency. It avoids a preliminary hotel search. It is not a verified direct sign-in route; the user may need to select login within the supplier home.

## Follow-up prerequisites
- Open the account-owned white-label dashboard at https://partners.wlbl.cloud/; verify Customer Login, actual login/registration/profile URLs or supported entry parameters, unified booking history and guest checkout; do not invent paths.
- Verify flight and activity entitlements and booking history; separate other suppliers.
- Confirm marketing sender branding, consent and unsubscribe handling, subscriber import/export/API, attribution, and contractual data responsibilities. No synchronization or marketing sends before verification.
- Bosphoras-owned newsletter: use an authenticated server endpoint and a private subscriber store, normalized email, locale, consent version/time, double opt-in and unsubscribe; rate limiting and anti-abuse; no account creation or data sharing as a side effect. Do not show an active form until its server-side delivery, privacy notice, confirmation and unsubscribe are tested.
- Custom domain booking.bosphoras.com: obtain exact DNS records from Settings > Domains, validate SSL, checkout, support, attribution and login persistence; no DNS changes in this preview.
- SSO is optional, requires authenticated Bosphoras identity and server-side signed requests; never create magic links using a bare email provided by an unverified user.

Sources: https://docs.liteapi.travel/docs/single-sign-on-deep-link-guide ; https://docs.liteapi.travel/docs/custom-domain-guide ; https://docs.liteapi.travel/docs/whitelabel-booking-site

## Prepared implementation (not activated)
- Member URLs: NEXT_PUBLIC_NUITEE_ACCOUNT_URL, NEXT_PUBLIC_NUITEE_LOGIN_URL, NEXT_PUBLIC_NUITEE_REGISTER_URL. Accept only verified Bosphoras supplier hosts. Default account link remains existing white-label home.
- Newsletter block and API are feature-gated. Apply docs/travel-newsletter-schema-review.sql only after reviewing target project and test environment, test RLS and rate limiting, set server-only TRAVEL_NEWSLETTER_SUPABASE_URL, TRAVEL_NEWSLETTER_SUPABASE_SECRET, TRAVEL_NEWSLETTER_RATE_SECRET (random), TRAVEL_NEWSLETTER_SMTP_HOST, TRAVEL_NEWSLETTER_SMTP_USER, TRAVEL_NEWSLETTER_SMTP_PASSWORD, TRAVEL_NEWSLETTER_FROM. SMTP configured for TLS port 465; confirm provider and sender before activation. Test on a controlled recipient only, set TRAVEL_NEWSLETTER_ENABLED=true and NEXT_PUBLIC_TRAVEL_NEWSLETTER_ENABLED=true only after complete end-to-end and privacy review. GET never confirms/unsubscribes; POST only, tokens are hashed, not logged. Build never sends mail. Campaign sending/one-click unsubscribe and consent export/retention remain separate launch gates. The existing unsubscribe URL is retained from the confirmation email; campaign sender must generate its own authorized unsubscribe workflow before sending offers.
- OVH hosts authoritative DNS (ns109.ovh.net, dns109.ovh.net). Add only exact records supplied by Nuitée, preserve root/www/MX/TXT, verify TLS and cross-service routing. Do not add booking domain to the Vercel app because it belongs to supplier hosting.

## Custom booking domain release gate
Use the exact host `https://booking.bosphoras.com` only after the Nuitée dashboard confirms domain ownership, certificate and production service. Set `NEXT_PUBLIC_NUITEE_WHITE_LABEL_ORIGIN=https://booking.bosphoras.com` and `NEXT_PUBLIC_NUITEE_CUSTOM_DOMAIN_VERIFIED=true` together in the intended Vercel environment; remove the flag for rollback. No DNS or environment change is performed by this commit. Existing verified hotel IDs, search context, tracking, support and terms use the configured origin; separately configured flight/activity entry points must be verified individually. Member action URLs may retain the legacy host if explicitly required, or use the activated custom host. Run `npm run travel:member:check`. The existing commercial review deadline 2026-12-02 is intentionally unchanged; renewed evidence is required before updating the deadline.

## Verification — 29 November 2026 (Europe/Istanbul)

### Domaine / SSL et état final
Deux CNAME exacts ont été obtenus dans le compte Nuitée puis ajoutés à la zone OVH :
| Nom dans la zone bosphoras.com | Cible |
| --- | --- |
| _7efd6d1fbccded3eca382cd527b43d3e.booking | _031dd75a8a71493f6ac97758c0f5ffbb.wzccmgtwzk.acm-validations.aws. |
| booking | d1gpo82tcsmib6.cloudfront.net. |

TTL par défaut 3600. Autorité confirmée : ns109.ovh.net / dns109.ovh.net. Comparaison avant/après : 15 → 17 entrées, uniquement ces deux ajouts. Racine, www, MX, SPF, DKIM, TXT, NS et DNSSEC conservés.

Nuitée a reconnu 2/2 enregistrements, provisionné le certificat puis affiché ACTIVE / Verified. Vers 17:40, https://booking.bosphoras.com répondait 200 avec validation du certificat ; HTTP redirigeait en 301 vers HTTPS. L’accueil français de la marque a été observé sur ce domaine.

**Dépendance de mise en production découverte :** Nuitée désactive l’ancien hôte lors de l’activation du domaine personnalisé. Une requête neuve à bosphoras.nuitee.link renvoyait 301 vers nuitee.com. Aucun réglage de coexistence ou de redirection historique n’était exposé.

Pour préserver les liens actuellement publiés et la validation préalable de mise en production, le domaine par défaut a été rétabli. Nuitée avait substitué bosphoras-luxury-stays.nuitee.link ; le sous-domaine a été explicitement remis à bosphoras. Une requête neuve a confirmé HTTP 200 sur bosphoras.nuitee.link.

**État final :** bosphoras.nuitee.link actif ; deux CNAME OVH conservés ; certificat booking valide mais domaine délié du compte chez Nuitée, avec page d’attente « not been linked to an account ». booking n’est donc PAS actuellement un site de réservation utilisable. Aucune variable de bascule Vercel n’a été ajoutée.

La prochaine activation doit être coordonnée avec le site Bosphoras après validation. Demander à Nuitée le maintien d’un alias historique ou une redirection conservant chemins et paramètres. En cas de réajout du domaine, relever les nouvelles instructions exactes : ne pas supposer que les jetons de validation resteront identiques.

### Identité visuelle
Sauvegardés et vérifiés sur le site servi :
- couleur principale #BF0D51 ;
- Raleway, avec les polices de repli Cairo/Rubik gérées par Nuitée ;
- CSS personnalisé : fond body/main #FAF8F9, texte de base #161616, survol #9E0B43 pour les classes réelles des boutons connexion/recherche, contour de focus #BF0D51.
Le CSS a été relu dans la page et les styles calculés body correspondent. Les textes blancs sur la photo de couverture restent lisibles. Le fond alternatif #FAF8F9 est utilisé ; pas de section #FFF2F6 ajoutée.

Le logo original existant est conservé. Le fichier exact /mnt/data/bosphoras-logo-anime-nuitee.svg n’est pas accessible dans cet environnement ; aucun équivalent animé retrouvé dans la recherche ciblée des téléchargements Bosphoras. Aucun dessin remplacé. Import, conservation de l’animation et rendu animé restent à tester avec le fichier original.
Le tableau de bord indique une redirection logo vers https://www.bosphoras.com/travel, mais le lien observé sur le site est une ancre d’accueil : écart à faire vérifier par Nuitée.

### Connexion, inscription, espace membre
| Action | Résultat observé | Décision |
| --- | --- | --- |
| Connexion | Bouton « Se connecter » ouvre une fenêtre e-mail/mot de passe ou Google sur l’accueil | Pas d’URL distincte démontrée |
| Inscription | « S’inscrire » change la fenêtre ; href observé # | Ne pas inventer /register |
| Compte / réservations client | Texte de gestion des réservations présent ; espace authentifié non testé | Conserver l’entrée accueil, route exacte non vérifiée |
| Réservations opérateur | https://connect.nuitee.com/booking/ dans Connect | Ne pas exposer comme espace client |
| Assistance | /help-center dans le pied de page | Route fournisseur vérifiée |

Connexion client affichée ; SSO désactivé. Aucun compte client, mot de passe ou lien magique créé. Aucun consentement explicite à la newsletter indépendante Bosphoras observé dans le formulaire d’inscription ; une inscription ou une réservation ne vaut pas consentement marketing.

### Hôtels, vols, activités et attribution
Produits du storefront : hôtels et vols ON / Live ; expériences affichées « — ». La ligne de marge expériences ne prouve pas l’accès à ce produit. Aucun lien activité supposé ni activation effectuée.

Marges affichées, lues sans modification : hôtels 4 %, vols 2 %, expériences 10 %. Pas de majoration invités.

Audit des générateurs réels : 88 destinations, 357 entrées éditoriales, 330 liens hôtels exacts, 317 hôtels fournisseurs distincts, 27 entrées sans correspondance directe, 0 correspondance ambiguë. Les 27 entrées utilisent la recherche générale ; liste complète dans travel-nuitee-direct-link-audit.json. Ce contrôle ne prouve pas les disponibilités de chaque hôtel.

Les 9 correspondances Istanbul fonctionnent. Navigation réelle vers /hotels/lp6558f17c : The Peninsula Istanbul, adresse correcte, chambres et prix EUR. language=fr, currency=EUR et clientReference=bosphoras_istanbul_lp6558f17c conservés.

La recherche de vols réelle a généré /flights/journeys avec adults, children, infants, maxStops, tripType, outOrigin, outDestination, outDate, inOrigin, inDestination, inDate et noms de villes, conformément au générateur existant. Test CDG–IST, aller-retour 29–30 décembre 2026, un adulte. Résultat final observé : 203 résultats triés par Meilleur, avec compagnies et prix ; aucune réservation effectuée. Aucun achat ni paiement exécuté ; commissions/payouts non validés par transaction réelle.

### Validation commerciale
Recherche LAS-3651 dans contact@bosphoras.com : trois résultats datés du 2 novembre, dont réponse Lina Elkhettar sur responsabilités, frais, liens éditoriaux, clientReference et domaine personnalisé. Aucun renouvellement plus récent trouvé dans ce dossier.

reviewBy reste 2026-12-02T00:00:00Z, soit 03:00 à Istanbul le 2 décembre. Le garde-fou désactive les liens directs à cette échéance. Ne pas prolonger sans nouvelle preuve commerciale. Une nouvelle confirmation auprès de Nuitée reste nécessaire ; aucun message n’a été envoyé pendant cette séance.

### Marketing Nuitée
E-mails de réservation storefront toujours activés ; expéditeur no-reply@nuitee.com ; copies ON vers contact@bosphoras.com ; langue du voyageur ; assistance gérée par Nuitée. Relances de panier déjà ON, conservées. Page Automations : « No automations yet », possibilités décrites de déclencheurs réservation, conditions, délais, e-mails et webhooks.

Cela démontre seulement un potentiel d’intégration événementielle. Export/API abonnés, champs de consentement, événements consentement/désinscription et synchronisation des exclusions n’ont pas été démontrés. Aucun transfert de contacts, automatisation ou campagne créé.

### Newsletter Bosphoras indépendante
Aucune variable TRAVEL_NEWSLETTER dans les vues Project et Shared de Vercel. Formulaire absent de la prévisualisation. Aucune base ou migration créée.

Le code préparé prévoit consentement explicite et version, normalisation, double opt-in, états pending/confirmed/unsubscribed, jetons hachés, expiration de confirmation, limitation des demandes et mutations uniquement en POST. L’infrastructure SMTP et stockage, les accès privés/RLS, l’authentification expéditeur, la délivrabilité, la confirmation, la désinscription, la rétention et un destinataire de test contrôlé ne sont PAS validés. Aucun envoi. Les drapeaux d’activation restent absents.

### Vercel et préservation
Prévisualisation READY :
https://bosphoras-o2jmemh05-cihans-projects-effb03c3.vercel.app

Déploiement dpl_CaixdktBbQK6FvDyXL1H7vncpv4W, branche feature/travel-member-entry-20261129, commit b861ec09f49eb422b410a4732bfd14c644c7ffea.

Production affichée Ready sur main, commit 6e820406ded646a2646bc83d3225a49f05dabe92 ; /travel → 307 /voyages → 200. Aucune suspension constatée. Le champ API live:false ne démontrait pas à lui seul une suspension.

Liste des variables refusée au connecteur (403), vérification effectuée dans Chrome sans révéler de secret. Recherche NUITEE : seulement NUITEE_API_KEY, aucune variable de domaine/membre. Aucune variable changée. Aucun budget, option payante, déploiement production, commit/push ou autre partenaire modifié.

### Tests mobile, desktop, langues et SEO
Prévisualisation et accueil fournisseur inspectés sur ordinateur et à 390×844. Largeur document = largeur de défilement à 390 px, sans débordement horizontal observé. Captures conservées.

Dix pages d’entrée localisées visitées : titres traduits, liens membres avec language, EUR et clientReference, canoniques localisées et alternates dix langues présents ; arabe RTL. Le HTML racine est initialement lang=fr dans app/layout.tsx puis corrigé après hydratation par DocumentLanguage ; relecture anglaise confirmée lang=en. Amélioration du balisage serveur à traiter séparément, sans modifier ici le domaine/site principal.

22 tests existants réussis : 4 routage membre + 18 frontière de recherche / transmission des critères. Audit catalogue réussi avec l’import de rendu next/link neutralisé pour exécuter la fonction réelle bookingTarget ; ce n’est pas un test de rendu Next. Les captures du navigateur vérifient séparément le rendu visible.
Nouveau build local complet non effectué : installation des dépendances interrompue par manque d’espace disque ; paquets Next incomplets créés pour cette séance supprimés. Le statut READY Vercel constitue la preuve de build existante.

### Documentation et étapes restantes
Ce fichier est préparé localement au chemin demandé docs/travel-member-marketing-integration.md et livré dans outputs/docs. Il n’a pas été poussé sur GitHub, afin de conserver le commit de référence et de ne pas déclencher de nouvelle construction facturable sans accord.

1. Fournir l’accès au SVG animé original et tester son import.
2. Confirmer avec Nuitée le comportement de l’ancien domaine et coordonner l’activation booking avec la mise en production approuvée.
3. Vérifier l’espace client authentifié et le mécanisme exact de liens connexion/inscription.
4. Renouveler la preuve commerciale avant le 2 décembre.
5. Qualifier les 27 hôtels sans lien direct et terminer les validations de parcours/attribution sans achat non autorisé.
6. Valider l’infrastructure et le consentement newsletter avant toute activation.


## Follow-up 29 November — independent newsletter readiness (preview only)
- Supabase account lists Love Lock Paris, medsestra.kz and Bosphoras Property Desk; there is no confirmed dedicated Travel project. Do not use Property Desk without explicit approval. Create/identify a dedicated project only with the owner's approval and review free-tier quota.
- Vercel environment listing returned 403; no credentials or flags have been changed. No mail was sent, no new database or paid resource created.
- Production stays disabled. The endpoint now limits both declared and streamed body size to 4 KiB, allows only JSON and URL-encoded forms, verifies the request Origin against a trusted canonical origin, and rejects non-production requests unless an explicitly opted-in Vercel preview with an exact Bosphoras deployment hostname is in use. Email links use that same trusted origin, so testing cannot unintentionally activate production subscriptions. Theme is aligned to #BF0D51.
- Isolated preview test requires TRAVEL_NEWSLETTER_PREVIEW_ENABLED=true in the specific preview environment, separate private test storage, controlled recipient and SMTP credentials. Deployment authentication may require the tester to sign in before following the confirmation link; test this explicitly. Never set production flags until privacy notice, consent history/retention, delivery, confirmed opt-in, unsubscribe and limits have been tested.
- Commercial deadline remains 2026-12-02 00:00 UTC. Do not extend without a new supplier confirmation. Draft request: confirm permission to use the exact hotel links and tracking under booking.bosphoras.com; confirm booking/merchant responsibilities and existing commercial conditions; supply official account-entry URLs, activity enablement and supported consent/export/webhook options. No renewal request sent automatically.

## Final Chat preparation — November 29
- Dedicated Supabase project was not created. Two active projects already exist (Love Lock Paris, Bosphoras Property Desk) and the inactive medsestra.kz must not be modified. Supabase Free permits two active projects across owned/administered organizations; the actual plan and available free capacity need dashboard verification. No charge or change to existing projects is authorized. Consider a separate free marketing-provider audience with double opt-in and unsubscribe if the free database quota is exhausted; do not enable the existing form before selecting and verifying the actual backend.
- SQL review proposal adds a global request limit and consent event history. No database mutation or mail send. Verify with an isolated test database and service-role-only access before applying. Review privacy and retention, do not publish until complete.
- `npm run travel:hotel-links:audit` now performs read-only coverage against the actual FR/EN mapping function at a fixed approved reference date. Logs enumerate each missing property; this is coverage, not proof of current availability or fresh commercial permission. Run `npm run nuitee:resolve -- --apply` only with the existing authorized supplier API key in a secure local environment and inspect candidate identity/address/country before committing. Do not print keys or raw private account data. Preserve all verified mappings.
- Public fetch from Chat could not verify the booking or travel site. Confirm real production HTML and TLS in the browser, both legacy/custom hosts, paths and attribution. The production note above records the custom domain activation after the historical rollback; do not repeat the earlier rollback unless a real failure is found.
- The draft supplier follow-up has not been sent; use original LAS-3651 thread and verified recipient. A genuine affirmative reply is required before extending the 2 December review deadline. Do not bypass the guard.


## Reprise Work — vérifications du 29 novembre 2026

### Domaine et liens publics
- Production `main@df773c602fd62a555b023d2a0c2627a223da7992` : déploiement `dpl_DqRTjuPwynuyZ2hZEpTYZf8j1NU3` READY, domaine public HTTP 200. Le champ de projet Vercel `live:false` subsiste ; le site public fonctionne effectivement. Aucun budget ni paramètre de suspension modifié.
- `booking.bosphoras.com` : HTTPS 200, HTTP 301 vers HTTPS, validation TLS réussie, certificat Amazon RSA 2048 S25 valable jusqu'au 15 juin 2027. DNS et MX inchangés.
- Ancien domaine : racine et ancien lien hôtel avec langue/référence retournent 301 vers `https://nuitee.com`, sans conservation du chemin ni des paramètres. Correction fournisseur nécessaire pour les anciens liens diffusés.
- Les dix véritables pages de recherche Bosphoras répondent 200 et transmettent leur langue, EUR et `clientReference=bosphoras_worldwide` au domaine personnalisé. Le HTML initial de ces dix pages déclare néanmoins `lang="fr"` ; correction SEO à prévoir, sans conclure du seul HTML sur la langue après hydratation.
- La preview fournie `40da98d` est READY mais son HTML utilise encore quatre liens vers l'ancien domaine. Les deux variables publiques de domaine doivent être configurées pour cette branche en Preview puis reconstruites. Tentative du connecteur Vercel : 403 ; aucune variable modifiée.
- Audit du build 40da98d : 88 destinations, 357 entrées, 330 correspondances, 317 propriétés distinctes, 27 manquantes, aucune ambiguïté. Les 27 lignes NUITEE_UNMAPPED ont été récupérées. Aucun nouvel identifiant attribué sans consultation fournisseur authentifiée.

### Stockage newsletter autorisé et créé
- Accord explicite du propriétaire reçu pour ajouter uniquement l'espace newsletter dans Bosphoras Property Desk (`udbzytlmcnljlegmolcx`), sans nouveau projet ni frais engagés.
- Correction du délimiteur PL/pgSQL du journal de consentement : commit `0239c87d90baa179f386dd0ee420cf2a9f59e541`. Son build Preview est READY : https://bosphoras-7uyufioyy-cihans-projects-effb03c3.vercel.app.
- Schéma corrigé validé dans une transaction annulée, puis appliqué : quatre tables `travel_newsletter_subscribers`, `travel_newsletter_limits`, `travel_newsletter_global_limits`, `travel_newsletter_consent_events`. Deux fonctions SECURITY INVOKER et un déclencheur dédiés. Aucun objet préexistant de Property Desk modifié.
- RLS activée, aucun droit de lecture anon/authenticated sur les quatre tables. Absence de politiques publiques volontaire : accès serveur service_role uniquement. L'avis INFO RLS sans politique est donc attendu (https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy).
- Tests SQL réussis, tous annulés : demande/confirmation/désinscription et historique, délai de renvoi, abonné déjà confirmé, limite IP 5/h, limite globale 100/h, confirmation expirée, désinscription répétée sans doublon de preuve. Aucune adresse réelle utilisée, zéro abonné et zéro événement conservés.
- Pas de connexion Vercel à ce stockage configurée : modification des variables refusée par le connecteur. Aucune clé récupérée ou exposée inutilement.
- Newsletter toujours désactivée. Expéditeur SMTP dédié, authentification du domaine d'envoi, secrets serveur, politique de conservation et nettoyage, parcours HTTP complet et envoi contrôlé à contact@bosphoras.com restent à valider avant activation. Aucun courriel ni campagne envoyé. Ne pas confondre tests SQL avec validation du double opt-in par courriel.
- Pas de transfert marketing Nuitée. Une synchronisation future doit exiger une preuve de consentement newsletter indépendante, sa version et sa date, et propager les désinscriptions/suppressions.

### Accès membre officiellement documenté
- Documentation officielle consultée : https://docs.nuitee.com/docs/single-sign-on-deep-link-guide.
- Mécanisme officiel SSO : POST serveur sur `https://{domaine}/v1/guest/auth/external-auth`, profil utilisateur identifié, timestamp et signature HMAC ; retour d'un lien magique à usage unique. Le même mécanisme traite inscription et connexion.
- Prérequis : Customer Login et SSO activés côté fournisseur, URL de repli, identité Bosphoras réellement authentifiée et secret serveur. Ces prérequis ne sont pas mis en place ici ; ne jamais signer une identité issue d'une simple saisie non authentifiée.
- Aucune route publique séparée connexion/inscription/historique n'a été confirmée. Le bouton membre reste dirigé vers l'accueil fournisseur avec sa connexion native ; cette solution ne constitue pas l'accès direct final demandé. Aucun compte client créé.

### Identité visuelle, assistance commerciale et limites
- SVG original accessible, 451264 octets, SHA-256 `85e6116bd1206f5bf14aff297a7698fb75abe79c05f00997e5866520cf674bea`. Masque et écriture inchangés. L'animation est autonome en CSS ; ni script ni ressource distante. Import et conservation effective de l'animation non testés.
- Le fournisseur documente SVG jusqu'à 5 Mo (https://docs.nuitee.com/docs/customizing-appearance), sans garantir la conservation des animations. L'enregistrement d'apparence s'applique immédiatement au site : attendre la validation des nouvelles modifications.
- Chrome ne peut plus être piloté : délai de connexion puis échec de capture. Le disque local signale ENOSPC même pour un petit fichier. Les contrôles visuels nouveaux desktop/mobile, l'import SVG et l'assistance Connect sont bloqués ; les captures plus anciennes ne prouvent pas cette nouvelle branche.
- LAS-3651 / Lina Elkhettar : relance non envoyée durant cette reprise en raison de ce blocage. Validation commerciale inchangée, expiration le **2 décembre 2026 à 00:00 UTC**. Ne pas prolonger sans réponse réelle.
- Demande à transmettre au dossier : reconfirmer liens directs, attribution et commissions actuelles, MoR/support/remboursements/chargebacks et frais ; rétablir les anciens liens avec chemin/paramètres ; préciser activation des activités sans option payante non autorisée ; fournir accès directs officiels connexion/inscription/historique ou prérequis SSO ; confirmer export/API/webhooks marketing et gestion du consentement/désinscription ; confirmer SVG animé, CSS et JavaScript personnalisés.
- Aucune nouvelle modification publiée en production. Présenter les résultats et obtenir la validation finale lorsque les blocages ci-dessus sont levés.


## Finalisation après nettoyage — 29 novembre 2026

Ce point d'étape remplace les blocages d'accès navigateur mentionnés plus haut, tout en conservant l'historique.
- Relance réellement enregistrée dans LAS-3651 auprès de Lina : commissions/attribution, responsabilités et exposition de la carte, anciens liens, accès membres officiels/SSO, activités (LAS-5247), marketing et consentement. Complément technique envoyé avec le SVG original en pièce jointe. Aucune réponse nouvelle ne reconfirme encore les conditions ; reviewBy reste le 2 décembre 2026 à 00:00 UTC.
- Test réel de l'import SVG : original 451264 octets ; le recadrage fournisseur produit un PNG statique de 20463 octets. Changement d'apparence NON publié puis annulé. Fichier original préparé sans aucune modification à `public/images/travel/bosphoras-logo-anime-nuitee.svg` ; blob Git `3e899cfe5b3290ec9cd78b2809f3af43f5b133ec`, identique à l'original. La méthode d'intégration Nuitée préservant l'animation reste à confirmer.
- Les deux variables publiques du domaine ont été ajoutées uniquement pour Preview / `feature/travel-newsletter-readiness-20261129`. Le prochain build de cette branche utilisera booking.bosphoras.com.
- Les 27 hôtels manquants ont été consultés avec la clé production existante dans la seule API Static Hotel Data : noms complets puis noms distinctifs abrégés, pays filtrés ; aucun appel rates/prebook/book. Aucune nouvelle identité vérifiée. Les résultats voisins étaient des établissements ou lieux différents. Rapport : `docs/travel-nuitee-unmapped-provider-review-20261129.json`. Aucun ID ajouté, repli de recherche générale conservé. Clé temporaire locale supprimée après consultation.
- Newsletter : nouveau login PostgreSQL `travel_newsletter_backend` sans héritage, superutilisateur, création de base/rôle, réplication ni BYPASSRLS ; trois connexions maximum et délais de requêtes bornés. Seules les quatre tables newsletter lui sont accessibles ; insertion/lecture du journal, pas de modification des preuves. Aucun privilège sur les autres tables, vérifié par inventaire et refus réel de lecture de `profiles`.
- Connexion via le pooler partagé gratuit donné par le tableau de bord, port 6543, pool applicatif limité à 1. Vérification TLS et nom d'hôte activés avec le certificat officiel téléchargé depuis Database settings. Aucune clé générale service_role de Property Desk transmise à Vercel.
- Tests avec ce login réel : réserve, délai de renvoi, confirmation valide/invalide/à usage unique, désinscription répétée, historique demandé/confirmé/désinscrit ; PASS. Données techniques de test nettoyées. Tests limites/expiration antérieurs et tests de frontière HTTP conservés.
- SMTP existant Bosphoras réutilisable uniquement avec `TRAVEL_NEWSLETTER_USE_EXISTING_SMTP=true` ; variables dédiées prioritaires. Hôte dédié smtp.mail.ovh.net, TLS 465 et expéditeur Bosphoras <contact@bosphoras.com>. Connexion TLS au serveur SMTP vérifiée, authentification/envoi à vérifier dans le parcours déployé.
- Accord du propriétaire reçu pour enregistrer l'accès en Production. Les secrets `TRAVEL_NEWSLETTER_DATABASE_URL`, `TRAVEL_NEWSLETTER_DATABASE_CA` (PEM encodé base64) et `TRAVEL_NEWSLETTER_RATE_SECRET` sont destinés à Production et à cette seule branche Preview pour la recette. Ne jamais les exposer en NEXT_PUBLIC ni les copier dans Git.
- Paramètres d'activation et formulaire activés seulement dans cette branche Preview protégée. Le serveur Preview refuse toute adresse autre que `TRAVEL_NEWSLETTER_TEST_EMAIL=contact@bosphoras.com`. Production : formulaire et inscriptions demeurent désactivés tant que la recette et la validation finale ne sont pas terminées.
- Nouveau backend PostgreSQL limité aux opérations newsletter, requêtes paramétrées ; ancien chemin Supabase dédié conservé pour compatibilité avec un futur projet newsletter séparé. Aucun traitement marketing Nuitée ni import de contacts.
- Restent à contrôler sur le prochain build : rendu desktop/mobile, envoi et réception contrôlés, GET de confirmation sans effet, POST de confirmation, désinscription et preuve de consentement, erreurs et absence d'envoi aux autres destinataires. La présence du SPF OVH a été vérifiée ; aucun DMARC trouvé, DNS laissés inchangés. La politique de conservation et son nettoyage restent à approuver avant ouverture publique.

## Chat follow-up — preview safety and booking language metadata
- Independently queried the authorized Property Desk database read-only: four newsletter tables have RLS; dedicated login has no unrelated profiles read privilege, neither anon nor authenticated can read subscribers; zero subscribers and zero consent events at check time. No SQL mutation or email sent.
- Actual prior preview GET returned 200 for French/English/Arabic/Portuguese/Chinese pages with form and booking domain; invalid confirmation token returned 400, syntactically valid dummy token displayed a confirmation form with no-store/noindex and no-referrer. GET does not touch the database. POST and SMTP require the controlled browser test; no GET-based mail trigger added.
- Preview now enforces the configured test email for *every* subscription/confirmation/unsubscribe mutation (not just initial registration); absent or invalid test mailbox fails closed. Repeat unsubscribe preserves original timestamp on PostgreSQL. SMTP error logging is a generic message only, no credentials, recipient or token. The preview/production shared database is still a design constraint: restrict test to authorized mailbox, clean test data before launch.
- Added Content-Language response header for all ten actual localized booking entries and explicit language tag on the complete collection, main, header and footer; preserve static rendering. Root document still initially has lang=fr because Next 13 shares one root layout; existing hydration correction remains. A route-group/layout restructuring is not part of this minimal SEO fix and needs separate performance/regression validation. Do not make all pages dynamic just for this attribute.
- Retention proposal for owner/privacy review (not applied): expire unconfirmed requests after a short operational period (suggest 30 days), remove stale rate buckets (suggest 7 days), review inactive confirmed contacts at least annually and retain suppression/consent evidence only as long as justified. Document the final durations, data rights, vendor roles and unsubscribe workflow in the privacy notice before public launch. Do not enable campaign sending until these are approved and tested.

## Newsletter — real test feedback and redesign
The controlled test mailbox registered one pending request at 2026-11-29 20:53 UTC; this proves database reservation, not SMTP delivery. Runtime logs were unavailable for the earlier request. The old false success path returned HTTP 200 when the database reservation was denied by the cooldown. New preview responses distinguish SMTP acceptance, cooldown, non-test mailbox and failure; production uses a neutral acknowledgement for suppressed/accepted requests to avoid disclosing existing subscription status. No inbox delivery is claimed by SMTP acceptance alone. Sanitized logs record accepted/not accepted or a whitelisted SMTP error code, not personal data or credentials. The new premium localized form animates the original mask during send, then replaces the form with a prominent compactable confirmation card only for an acknowledged request. No test message has been sent by Chat. Existing cooldown, test mailbox restriction, double opt-in and production feature gate are unchanged. Real authenticated POST and receipt still require the controlled form test; the pending row's last_sent_at records reservation, not delivery.

## Newsletter confirmation correction — 30 November 2026
- Owner reported delayed receipt at the original test mailbox and immediate receipt at the authorized external test mailbox. Vercel runtime logs confirmed SMTP acceptance for each; Supabase still pending after both tests. No changes to SMTP or DNS required at this stage.
- Owner screenshot showed raw JSON unavailable after pressing the confirmation button. The previous form served Referrer-Policy no-referrer while POST demanded exact Origin: browser navigations can send Origin null under that policy. Changed to strict-origin (origin only, never token-bearing path/query) and allow null/missing Origin only for token forms with browser-controlled same-origin, navigate, document Fetch Metadata; explicit foreign origins, same-site/cross-site, iframe, JSON and missing metadata remain rejected. Scope and token checks stay intact. All form errors now render localized branded HTML with a real HTTP error status, and sanitized stage logs distinguish origin/body/token/store failures and successful actions. Added automated boundary and GET tests; confirmation and unsubscribe on a fresh preview remain to be validated by the owner. No manual subscriber state changes.

## Newsletter launch and branded transactional emails — 30 November 2026
- Actual end-to-end preview test: SMTP accepted 21:47:01 UTC, confirmed 21:47:39 UTC, unsubscribed 21:50:22 UTC; verified one confirmation event and one unsubscribe event in Supabase; previous cooldown rejected. Owner reported Gmail immediate receipt and requested production publication and professional emails.
- Branded responsive HTML plus plain-text confirmation emails for all ten languages, existing original mask, Bosphoras colors, clear CTA, 24-hour validity, privacy and unsubscribe links, sender identity and reply-to; no tracking pixels or campaign sending. Confirmation and unsubscribe pages now use action-specific final wording. Short localized privacy notice identifies controller, purpose and withdrawal channel. No marketing synchronization with Nuitée. New email rendering/delivery remains to be verified on production.
- Production activation requires both TRAVEL_NEWSLETTER_ENABLED and NEXT_PUBLIC_TRAVEL_NEWSLETTER_ENABLED set true for Production, restricted database URL/CA/rate secret, from address and existing SMTP opt-in or dedicated SMTP values. No preview test restriction in production; keep preview gated. The existing production environment has not been independently verified because Vercel denies environment reads from Chat. No DNS or SMTP credentials changed. Retention cleanup policy remains pending; test records are not eligible for campaigns (pending/unsubscribed); no new campaign was authorized or sent. Do not modify other Property Desk tables.

- Chat attempted the authorized production-only flags and non-secret SMTP settings via Vercel; API returned 403, no changes were confirmed. Production configuration checks now fail a build if the UI/API activation flags disagree or required restricted database and mail settings are missing. An authorized dashboard user must apply/verify production flags; no credentials are printed. Production release of code can proceed with newsletter disabled until flags are set. Do not infer a successful public activation from a READY deployment alone.

## Production rollout and operator handover — 30 November 2026
- Production commit 4fbf7155882b2986edd7488a3e1e9edd5af65fc7 deployed READY; fresh production build also READY, official /voyages and immutable production deployment return 200 with booking host present but newsletter form absent, while the matching HTML-email preview renders it. The Production client flag is not effective in the deployed build. Vercel environment reads/writes from Chat remain forbidden; owner must explicitly verify both activation flags target Production, and the required private settings also target Production, then rebuild. No public email send or public subscriber creation tested.
- Verified FR/EN/RU/AR privacy policy URLs and the original mask PNG all return HTTP 200 on the canonical domain. Sender postal address matches the existing FR privacy policy. No change to DNS.
- Exactly two controlled preview test rows (one pending, one unsubscribed) were deleted using email + expected status and exact request/unsubscribe timestamp; cascaded only their test events. Post-cleanup subscriber count and consent-event count both zero. No unrelated data touched. Prior preview success retained as aggregate operational evidence above. Old test email tokens no longer usable.
- Private operator SQL added for counts, language breakdown, consent audit and reviewed retention cleanup. No public administration endpoint or subscriber export added. Existing Supabase access only; no extra database privileges. pg_cron is available but not installed in the shared project; do not enable or schedule cleanup silently. Pending cleanup proposal 30 days, rate bucket cleanup 7 days, confirmed/suppression data reviewed separately; no actual non-test deletion or scheduled retention performed. Update privacy notice with final approved retention schedule before mass campaign launch.
- Nuitée LAS-3651/LAS-5247 and recent sender search in connected Gmail returned no matching messages; this does not establish that the contact@bosphoras.com mailbox has no reply. Supplier review remains due 2 December 2026; no unsupported extension or booking claims added.
