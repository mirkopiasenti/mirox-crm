# /database/ — Migrazioni SQL storiche

## Black List Call Center —18/11/2026, migration applicata

`20261118214531_cc_chiudi_rilavorazioni_blacklist.sql` aggiunge un trigger AFTER INSERT su `blacklist` e due funzioni senza permesso di esecuzione per i client in `mirox_cc_privato`. Il trigger DEFINER applica la chiusura nella stessa transazione dell'inserimento autorizzato dalla RLS esistente. CF/P.IVA confrontato con trim e maiuscole, con collegamenti già memorizzati ad anagrafica, chiamate e lead. I numeri di telefono e i nomi non partecipano al riscontro.

Le chiamate aperte passano a `completato`, i passaggi in sospeso a `chiuso`, i non presentati da lavorare a `lavorato`. I lead da lavorare passano a `chiuso`, il follow-up pendente viene rimosso e l'attività di sistema conserva lo stato precedente. Esiti, note, date originarie, presenza e stato dell'appuntamento vengono conservati. Il recupero iniziale usa la stessa funzione una volta sulle voci già presenti, senza duplicare attività di sistema al retry. Nessun cambio a colonne, RLS, RPC o procedure di prenotazione. Test SQL isolato con `node scripts/check-cc-blacklist-sql.cjs` e PGlite disponibile sul percorso dei moduli. La modifica alle tabelle condivise va applicata solo su conferma.

Applicata e riletta in produzione con autorizzazione il 18/11 come `20261118215150`. Chiusi 1 ricontatto, 13 passaggi sospesi e 1 non presentato. Le 180 voci di blacklist e le impronte dei campi storici di chiamate e appuntamenti coincidono con il preflight. Trigger e privilegi verificati. Inserimento di prova come operatore autenticato con rollback, zero righe di prova rimaste. Advisor sicurezza invariato.

## Note contratto —16/11/2026, migration applicata

`20261116163541_note_contratto.sql`, creata con CLI, applicata/riletta
production16/11 come `20261116172228`:
nuova `vendita_note_contratto` con UUID richiesta PK, contratto, testo1–4000,
autore login/nome snapshot e created_at DB. FK al contratto ON DELETE CASCADE,
indice `(contratto_id,created_at DESC,id DESC)` per storico/cursore. Autore UUID
senza FK alle tabelle condivise, nome conservato nello storico. RLS ON senza
grant browser; service_role soltanto SELECT/INSERT, niente UPDATE/DELETE.
Nessun cambiamento a colonne, trigger, RLS/grant esistenti, anagrafica/profili/CC;
nessun backfill, stato/revisione/punteggio o notifica. Funziona per tutti i contratti
preesistenti e nuovi, anche verificati; le Note controllo restano separate.
Lettura/aggiunta via action `get_note_contratto`/`add_nota_contratto` della Function
esistente con ACL Verifica Contratti fresca. UUID/autore/contratto/testo impediscono
duplicati nei retry e conflitti; testo salvato immutabile, timestamp lato DB.
SQL QA isolato: `MIROX_PGLITE_MODULE=/percorso/@electric-sql/pglite node scripts/verifica-note-contratto-sql.js`.
Registro0righe e RLS/grant corretti;2873contratti/5850documenti/9541anagrafiche/
609segnalazioni, profili/ACL, bucket/oggetti e colonne/policy/grant/trigger/funzioni
precedenti identici per impronta. Advisor warning/errori invariati; solo INFO RLS
senza policy41vs40 atteso sul nuovo registro server-only. Nessuna nota reale creata.
Prove private ignorate `.backup-private/release-note-contratto-20261116/`.

## Segnalazioni da Customer Base —22/11/2026

La Function `apri-segnalazione-mobile` accetta Customer Base con categoria canonica e snapshot coerenti. Reload Forever produce ASK - Normalizzazione, Altro Interna negozio con nota obbligatoria. Il flag `reload_forever` del contratto resta indipendente dall'apertura. Il registro `segnalazioni_mobile_richieste`, le RPC service-only e il bucket esistente gestiscono snapshot, retry e copia degli allegati come per Mobile e Fisso. L'estensione non richiede migration.

## Segnalazioni da Fisso —18/11/2026, estensione applicativa pubblicata

Lo stesso registro `segnalazioni_mobile_richieste` e le RPC prepara/completa gia generiche supportano anche Fisso senza DDL. La Function esistente `apri-segnalazione-mobile` verifica categoria canonica e snapshot coerenti Mobile/Fisso; nel Fisso ammette soltanto Professional Cloud/Altro, senza fidarsi della categoria ricevuta. Stesse ACL fresche Verifica, copie server-side di tutti e soli gli allegati del contratto e finalizzazione atomica/idempotente. Hash/chiavi/retry Mobile precedenti conservati, cache browser Fisso separata. Nessuna query o scrittura production, backfill, schema/RLS/grant/RPC/sequenza o nuova tabella/bucket/Function da applicare. Pubblicato18/11 con `9f23b10`: CI44278001931 LinuxNode22/Windows verde,845test; Netlify6afd725beb82b62cc8e43052 online. HTTP14asset/HTML/script/stili/PrettyURL e4API401 verificati.

## Segnalazioni da Mobile —14/11/2026, migration applicata

Pulizia test14/11 richiesta esplicitamente dal proprietario dopo collaudo manuale riuscito: eliminate625/626/627, le3richieste in `segnalazioni_mobile_richieste` e8copie in `segnalazioni-files` via API Storage. Guardie su ID/impronte e transazione, poi rilettura0record/0richieste/0file; altre606segnalazioni, contratti/documenti/anagrafiche, altri file e sequenza627 invariati per impronta. Originali conservati, nessuna migration/schema/RLS o modifica applicativa. Conferma MCP scaduta senza esecuzione; eseguito con psql/pooler/TLSverify-full. Prove private ignorate `.backup-private/elimina-segnalazioni-test-20261114/`.

Rettifica UI14/11 pubblicata con `b3782b5` (CI43583316045 Linux/Windows806test e HTTP verdi): dopo la creazione compare la conferma e resta
aperto il dettaglio del contratto in Verifica Contratti. La segnalazione entra
sempre in Da gestire; nessuna modifica a Function, schema, RPC o dati necessaria.

`20261114090437_segnalazioni_mobile.sql`, generata con la CLI, applicata/riletta
production14/11 come `20261114092756`:
nuovo registro `segnalazioni_mobile_richieste` RLS con SELECT/INSERT/UPDATE solo
service_role e due RPC INVOKER senza EXECUTE browser. Prenota ID dalla sequenza
Segnalazioni già esistente, conserva UUID/hash/autore/snapshot e lease2min.
`prepara_segnalazione_mobile` serializza i retry e rifiuta autore/payload/fonti
diversi; `completa_segnalazione_mobile` richiede la lease e tutte le copie Storage,
poi inserisce Segnalazioni e marca il registro completato nella stessa transazione.
Le copie parziali sono riprendibili, senza riga incompleta in Da gestire; originali
immutati. Nessuna modifica a colonne, policy, grant, trigger o dati preesistenti
di Segnalazioni/vendita/anagrafica/CC; nessun nuovo bucket, backfill o invio.
Solo Mobile: dal16/11 la Function richiede la sola ACL Verifica Contratti fresca
per aprire dal contratto. Pagina Segnalazioni/letture/gestione conservano l’ACL
separata; nessun UPDATE di profili o ACL, né modifica a grant/RLS/RPC/schema. Reload Forever/Professional Cloud → ASK - Normalizzazione; Altro →
Interna negozio, note obbligatorie. Registro0righe, grant/RLS/RPC corretti;
2864contratti/5832documenti/9540anagrafiche/9profili/606segnalazioni, sequenza624,
bucket/oggetti e schema/policy/grant/trigger/funzioni precedenti identici per impronta.
Advisor warning/errori invariati; INFO RLS senza policy40vs39 atteso per registro
service-only. Snapshot privati in `.backup-private/release-segnalazioni-mobile-20261114/`.
QA isolato: `MIROX_PGLITE_MODULE=/percorso/@electric-sql/pglite node scripts/verifica-segnalazioni-mobile-sql.js`.

## Riscontro Mobile in attesa —13/11/2026, dati applicati

26contratti Mobile `da_controllare`,25PDA testuali e1scansione controllata
visivamente; nessuna delle3opzioni Reload Exchange/Forever/Professional Cloud
presente, flag e gestioni già coerenti. Eliminate soltanto26righe di override
`vendita_stati_verifica_manuale` (22Da confermare/4Da verificare), ripristinando
l’esito visibile In attesa. Registro `anagrafica_codici_cliente_windtre`:82→86righe,
4codici con punto letti dalle PDA inseriti in append; valori precedenti invariati.
Nessuna UPDATE a contratti o anagrafica, né schema/RLS/grant/trigger nuovi.
Perimetro esatto, versioni e updated_at verificati nella transazione; hash integrale
contratti invariato e rilettura indipendente di26contratti/allegati/registro.
Preflight/reset/rollback su perimetro-versione-contratto-effetti collaterali provati
in PGlite0.5.13. Esecuzione psql via pooler IPv4/TLS verify-full dopo conferma utente
e scadenze del connettore MCP. Manifest, SQL, PDF e prima/dopo soltanto in
`.backup-private/mobile-in-attesa-20261113/` ignorata, senza dati cliente in Git.
La nuova action di sola lettura get_codici_cliente usa il registro esistente e la
ACL Verifica Contratti; nessun grant diretto al browser. Codice UI/API pubblicato, build e785/785test verdi. Pubblicato13/11 con `18d71f6`: CI43447547729 LinuxNode22/Windows verde,785test; Netlify6af7251873130dbaa4ce7858 online. Verificati6asset/HTML/script/stili/PrettyURL e action get_codici_cliente401 senza JWT. Nessuna nuova scrittura DB nel push.

## Gestione Reload Forever —13/11/2026

Migration sorgente `20261113100628_reload_forever_gestione.sql` creata tramite CLI,
applicata/riletta production `20261113101528`. Aggiunge solo la colonna text nullable
`vendita_contratti.reload_forever_gestione` e un CHECK: se valorizzata richiede
`reload_forever=true`, categoria Mobile/Customer Base e valore Mantieni attiva o
Richiedi disattivazione. NULL ammesso per storico/client precedenti, senza default
o backfill; la creazione via nuovo backend richiede la decisione se flag true.
Gestione distinta dalla presenza letta dalla PDA: richiedere non certifica una
disattivazione eseguita. Nessuna nuova email/notifica o cambio a Smartphone Reload.
2860contratti precedenti/RLS/grant/trigger/vincoli preesistenti identici per impronta;
advisor prima/dopo invariati. Controlli privati in
`.backup-private/reload-forever-gestione-20261113/verifica-migrazione.json` ignorata.
QA PostgreSQL PGlite0.5.13: `scripts/verifica-reload-forever-sql.js`; build e767/767test
verdi. Pubblicato13/11 con `637643a`, CI `43409260251` Linux/Windows verde (775test) e Netlify `6af6e630ffdc19707b029587` online. Verifica HTTP di12risorse, script/stili inline, PrettyURL e4API401 senza JWT riuscita.

Segnalazioni12/11, Da gestire: riusa i campi esistenti. ASK salva `azione_eseguita=ASK`, numero non vuoto, tipo iniziale e note; Angel salva `azione_eseguita=Angel`, note e valori ASK nulli. Entrambi impostano Segnalazione in Corso e data apertura per comparire nel Riepilogo. Interna negozio conserva i valori e stati precedenti. Nessuna nuova colonna, stato, migration, constraint, trigger o email; nessuna riscrittura dello storico.

Allegati Segnalazioni 04/12. I dettagli leggono gli oggetti della cartella `segnalazione_<id>` nel bucket privato `segnalazioni-files` e l’eventuale link storico già salvato. Una risposta Storage in errore mostra un avviso distinto dall’elenco vuoto. Schema e policy restano quelli esistenti.

Segnalazioni12/11, classificazione all’inserimento: valori nuovi di `gestione_pratica` Angel/ASK/Interna negozio e sottotipo ASK nel campo gia esistente `tipo_ask` (null fuori ASK). Nessuna modifica schema, CHECK, RLS, RPC o bucket; i PDF restano negli stessi path `modelli/disdetta` e `modelli/comportamento-scorretto`. Nessuna riscrittura dei valori storici; le nuove scelte sono salvate solo all’invio di nuove segnalazioni.

Segnalazioni 22/11. `segnalazioni.gestione_pratica` è testuale e accetta anche `Disattivazione Più Sicuri`. Le nuove segnalazioni con questa scelta salvano `tipo_ask` a null. Tre pratiche in Da gestire sono state riclassificate in produzione il 22/11 con un aggiornamento atomico del campo e il normale timestamp di modifica. La rilettura ha verificato lo stato e tutti gli altri campi. Nessuna migration.

Il pulsante Disattivata usa i campi esistenti `azione_eseguita`, `stato`, `data_chiusura` e `data_apertura_segnalazione`. L’UPDATE riguarda una segnalazione ancora in coda con la stessa gestione e conferma la chiusura se restituisce il suo ID. Note, riferimenti ASK e allegati sono conservati.

Segnalazioni Più Sicuri 03/12. Il modulo salva `numero_contatto` a null e riusa `dettagli_segnalazione` per l’intestazione testuale `Cellulari da disattivare` seguita da un numero per riga. I dettagli riconoscono questo formato per la gestione Più Sicuri con contatto assente e leggono le altre pratiche con il formato storico.

La migrazione sorgente `20261203193807_segnalazioni_piu_sicuri_webhook.sql` aggiunge il registro di consegna ed esito `segnalazioni_piu_sicuri_webhook`, con RLS attiva e quattro RPC INVOKER service-only. `segnalazioni_piu_sicuri_crea` salva la pratica e il registro nella stessa transazione con lock per `request_id`. L’indice parziale sulla prossima consegna serve alla claim per al massimo cinque lavori con `FOR UPDATE SKIP LOCKED`. Il lease protegge la registrazione di un tentativo dall’arrivo anticipato dell’esito e dai ritentativi concorrenti.

`segnalazioni_piu_sicuri_esito` controlla riferimento, modalità, insieme dei cellulari e stato calcolato. Registra la risposta e aggiorna in un’unica transazione la sola pratica ancora in coda con la stessa gestione e gli stessi cellulari. Gli esiti per i numeri sono copiati nelle Note Back Office come stati normalizzati. Una prova usa una riga di registro senza FK verso una segnalazione, con `dry_run=true`. La migrazione conserva tutte le tabelle e le policy esistenti. Verifica SQL con `scripts/check-piu-sicuri-webhook-sql.cjs` e PGlite 0.5.13.

Applicata e riletta il 03/12/2026 come `20261203210603`. RLS, indice e quattro RPC INVOKER service-only verificati. Il registro appena creato era vuoto e le 623 segnalazioni esistenti avevano la stessa impronta pre e post migrazione.

Il collaudo del 03/12 ha registrato una riga di prova separata con `dry_run=true` e `segnalazione_id=NULL`. I due esiti simulati di Grokbot sono stati accettati dal callback autenticato e riletti nel registro. L’impronta delle 623 segnalazioni è rimasta identica.

Il registro Mirox memorizza la consegna del webhook e l’esito di fine pratica. L’ordine di lavorazione, la sospensione serale e il riscontro dei singoli numeri in dubbio sono gestiti nel registro di Grokbot. Durante la sospensione la segnalazione Mirox resta in Da gestire.

Attivazione del 03/12/2026 verificata in sola lettura dopo il deploy. Le 623 segnalazioni precedenti hanno la stessa impronta. La pratica Più Sicuri già in Da gestire è rimasta in coda manuale. Zero righe webhook retroattive.

## Assicurazione impianti Luce e Gas — 12/11/2026

Sorgente `20261112214904_vendita_energia_assicurazione_impianti.sql` creata con CLI
ufficiale; applicata/riletta production come `20261112215514`. Aggiunge soltanto
`vendita_contratti.assicurazione_impianti` boolean nullable senza default e CHECK
`vendita_assicurazione_impianti_energia`: valori non null solo su snapshot Energia.
True=Sì, false=No, NULL=storico/non rilevata o altre categorie. Nessun backfill:
i 2860 contratti esistenti conservano tutti i campi precedenti (hash identico).
RLS, grant, trigger, advisor e tabelle CC invariati. Nessuna nuova RPC o policy.
Il wizard richiede una scelta esplicita per ogni nuovo Energia Consumer/Business;
backend verifica la categoria reale e il tipo booleano prima di ogni scrittura.
Bozze precedenti senza scelta richiedono completamento dal carrello. Verifica
Contratti espone il dato in sola lettura; l’eventuale cambio categoria fuori
Energia lo azzera. Nessun nuovo conteggio/polizza/punteggio o modifica CSV.
QA SQL isolata: `scripts/verifica-assicurazione-impianti-sql.js` con
`MIROX_PGLITE_MODULE` puntato a PGlite0.5.13 temporaneo, senza dipendenze npm nuove
nel progetto. Storico, Sì/No, Consumer/Business e CHECK/cambio categoria verificati.
Suite completa723/723 verde. Pubblicato il12/11 con `b602816`, CI43316501274
Linux/Windows verde e Netlify6af6380510ea6e2e7e177eb3 online; HTTP delle pagine/asset
e API401 verificati. Nessuna ulteriore migration durante il push.

Segnalazioni12/11, colonna Gestione pratica: sola visualizzazione di `segnalazioni.gestione_pratica` e `tipo_ask` nelle liste Da gestire/Riepilogo. ASK con tipo mostra `ASK - <tipo_ask>`; senza tipo storico resta ASK. Nessuna migration, query aggiuntiva o scrittura dati.

Segnalazioni11/11/2026: modifica della pagina senza migration o scritture dati. I nuovi record omettono `urgenza`, gia nullable e compatibile con il CHECK esistente; gli eventuali valori storici sono conservati. Escalation non e piu selezionabile e viene presentato come Segnalazione in Corso per compatibilita. Nome operatore dal profilo autenticato e ricerca CF/P.IVA tramite AnagraficaHelper (sola lettura anagrafica); le correzioni di ragione sociale/numero sono salvate soltanto nella segnalazione. Schema, RLS, RPC, trigger, bucket, profili e tabelle CC invariati. Ulteriore semplificazione11/11: nuove segnalazioni con stato `Da gestire`, nessun assegnatario; i record legacy In attesa Assegnazione/Assegnata sono letti nella coda comune senza UPDATE. ASK Manuale salva l’autore autenticato. Rimossi invii email dal modulo e bloccati lato API anche i client legacy (410), senza modificare o eliminare template/log a DB.

I file `.sql` nella root di questa cartella sono **migrazioni storiche parziali** applicate manualmente nel SQL Editor di Supabase (o via CLI) durante lo sviluppo. `staging/` contiene invece bootstrap one-shot destinati esclusivamente a database staging nuovi e vuoti.

Nota UI04/11: ampliato il selettore periodo condiviso Gare/Avanzamento in
`moduli/dashboard_pezzi.html`; soli CSS/raggruppamenti etichetta-campo, senza
modifiche DB, alle regole o alle configurazioni mensili. Pubblicato04/11 con `3454cfe`, CI41859513225verde e
Netlify6aeb50fdd37bd8459551ab7b online; CSS/markup/script e asset condivisi
identici via HTTP.

## Monitor negozio — migration applicata05/11/2026

La migration `20261124215619_monitor_sprint_novembre.sql` aggiunge
`mirox_monitor_privato.sprint_novembre_2026`, quattro valori iniziali per
metrica, con RLS e senza grant alle API. Il lettore privato aggiunge
`mirox_sprint_novembre_2026` alla sola proiezione v2 delle quattro metriche
configurate durante il 24–30/11/2026 Europe/Rome, includendolo nella revisione.
La configurazione iniziale si ricava con il motore mensile da una lettura
coerente di novembre. Importi iniziali e prove production restano privati.
Nessuna modifica a catalogo, obiettivi mensili, viste o tabelle operative.

La migrazione `20261128163629_monitor_rettifica_sprint_novembre.sql`
aggiunge `punti_iniziali_rettifica` nella stessa tabella privata, ammesso
solo per la metrica Extra Gara P.IVA (21). Il lettore conserva il campo
precedente e proietta quello nuovo solo dal 28 al 30 novembre Europe/Rome.
Il riferimento effettivo, acquisito in sola lettura col motore mensile,
resta in `.backup-private/sprint-monitor-20261128/`. Il file privato
`attiva.sql` inizializza una sola riga con controllo su retry e scadenza.

**Revisione18–19/11 applicata e riletta come20261119123037:**
`20261118223737_monitor_diretto_supabase.sql` aggiunge soltanto lo schema privato
`mirox_monitor_privato` e due funzioni, senza tabelle/trigger/policy sulle sorgenti.
RPC pubblica INVOKER `mirox_monitor_leggi(text,text)` con EXECUTE anon/authenticated,
che delega a una funzione DEFINER privata con search_path vuoto: la credenziale
256bit, stato attivo e negozio sono verificati prima/dopo le letture.
Un fingerprint di `pg_current_snapshot()` rileva le modifiche senza contatori
scritti dalle operazioni del CRM; il successivo hash della proiezione evita
trasferimenti per transazioni estranee al monitor. Nessun nuovo grant o policy
sulle tabelle operative. Solo campi tecnici in allowlist, senza anagrafica,
documenti/codici cliente/note; agenda con codici brevi/orari/durata/presenza.
Giorno/mese server Europe/Rome, ultimo CSV globale e FTTC fuori mese conservati.
Solo `last_seen_at` del dispositivo viene aggiornato, al massimo ogni5min.
Nessun dato storico da ricopiare. Production: funzioni/source hash e grant corretti;
colonne/RLS/policy/trigger/grant/funzioni preesistenti identici.87/88tabelle pubbliche
identiche per impronta (2903contratti/548appuntamenti/9profili); solo il checkpoint
del cron Guardian e cambiato durante la finestra. Collaudo su postazione sintetica
con ruolo anon, proiezione/privacy/cache/revoca e rollback:0dispositivi test persistenti.
Advisor invariati, nessun backfill o scrittura ai dati operativi.
Runtime pubblicato19/11 `bcf2009`, Netlify6afeed2cc8e8a2b629369ea0 online;
CI44526065285 Linux/Windows verde873test, preflight RPC remoto verificato.
Reinstallazione del servizio sul PC ancora da eseguire; nessun altro DDL richiesto.
Prove locali: `scripts/check-monitor-diretto-sql.cjs`, senza accessi production.

`20261105123113_monitor_kpi_dispositivi.sql` aggiunge soltanto tre tabelle
`mirox_monitor_dispositivi`, `mirox_monitor_audit`, `mirox_monitor_rate` e tre
RPC INVOKER `mirox_monitor_amministra`, `mirox_monitor_associa`, `mirox_monitor_limita`.
RLS ON, nessun privilegio PUBLIC/anon/authenticated; service_role con DML minimo,
audit append-only e nessuna cancellazione dispositivi. Hash SHA256 della chiave
casuale256bit e del codice monouso15min, mai segreti in chiaro; rate20/15min,
bucket HMAC/IP senza IP in chiaro e cleanup opportunistico24h/max10000bucket.
Scrittura Admin con profilo fresco e audit atomico, associazione monouso/retry,
revoca idempotente; nessuna funzione DEFINER o modifica schema/RPC/RLS/trigger
legacy/profili/appuntamenti. Script creato con CLI ufficiale, QA PGlite0.5.13
isolato50check verdi. Applicata su consenso esplicito come versione20261105131100;
profili/appuntamenti/RPC/policy/trigger legacy identici per impronta. WARN/ERROR
advisor invariati, sole3INFO RLSdenyclient attese. Nuove tabelle vuote; nessun
dispositivo/sessione/cliente di prova creato. Non rilanciare migration storiche/WIP.
`20261105131304_monitor_privilegi_service_role.sql` applicata20261105131331: revoke/grant
espliciti per neutralizzare i default ALL service_role sulle sole tre tabelle
nuove; audit append-only reale, dispositivi senza DELETE/TRUNCATE, nessun
cambio ai default globali. QA isolata ampliata50check con gli stessi default.
Monitor online88794dd/CI42034207778verde/Netlify6aec817fc578cdeb2b6d097e;
nessuna postazione o associazione di prova creata, installazione TV al proprietario.
06/11: revoca involontaria riferita dall'utente durante il collaudo PC. Fix locale
della riscrittura DPAPI e degli errori nel solo helper Windows; nessuna nuova
migration o scrittura DB da Codex, schema e regole associazione invariati.
Il nuovo avvio installer tramite installa-monitor.cmd riguarda solo il PC;
nessuna operazione database da ripetere durante l'aggiornamento del pacchetto.
Revisione2: letture aggregate/log production confermano errore23505 sul vincolo
mirox_monitor_dispositivi_token_hash_key durante nuova associazione. La revoca
conserva l'hash per impedirne il riutilizzo: comportamento DB corretto, helper
aggiornato per rigenerare la chiave dopo403 anche dallo stato legacy pending.
Nessun hash/codice/cliente letto o scritto da Codex; nessuna migration nuova.
Rilascio06/11 con42ddc96: refresh KPI3s, cache snapshot1s e frontend1s, senza nuove
RPC/trigger/Realtime o modifiche alle tabelle condivise. Snapshot e regole
conteggio identici; letture aggregate piu frequenti (13800in08:30–20:00,
28800se il PC resta24h). Nuovo updater della pagina indipendente dal DB, chiave
DPAPI e associazione conservate; nessuna nuova scrittura/migration da applicare.
Debug approfondito06/11 include verifica isolamento/privilegi preesistenti e
regressioni con dati sintetici; installer/CI/updater non modificano il DB reale.
Report operativo: [debug monitor](../docs/MONITOR_DEBUG_2026-11-06.md).
QA55checkSQL PGlite isolati e687test/CI Linux+Windows verdi. Nessun nuovo consenso o applicazione SQL necessari per questo rilascio.
[Guida runtime, Windows e attivazione](../docs/MONITOR_NEGOZIO.md).

Correzione visiva 09/11. Margini dello schermo e sfondo del logo gestiti nella
pagina. Snapshot, frequenza di lettura e associazione restano quelli del 06/11.
L’impaginazione successiva affianca Day by Day e agenda e amplia il mensile.
Usa lo stesso snapshot con riepilogo della giornata ed elenco dei confermati in
attesa. La rotazione a sei appuntamenti per pagina e la riserva del 2,5% della
larghezza per lato avvengono sullo schermo.

## Accesso bonus da novembre2026 — applicato04/11/2026

Rettifica UI04/11 successiva al rilascio, pubblicata: ! sui requisiti
mancanti soltanto con almeno una riga di compenso>=1EUR nella medesima scheda;
OKverde/KOrosso in grassetto con override sul tema comune, anche nel PNG.
Sole modifiche a renderer/CSS,74test mirati e build verdi; nessuna nuova
lettura/scrittura DB, variazione a soglie/regole/importi o modifica schema.
Suite completa642/642verde; push3bf67e2completato, CI41917579587LinuxNode22verde,
Netlify6aeba5386a825ab30200cd78 online. HTTP200/SHA/inline identici, condizione
>=1EUR e colori/peso800!important verificati; tema/core invariati. Nessuna
configurazione dati da riapplicare.

`configura_accesso_bonus_da_novembre_2026.sql` porta il minimo della gara Fisso
a10 e aggiorna le due citazioni di8 nel popup, esclusivamente nelle2670righe
Fisso dei890mesi novembre2026–dicembre2100. Il motore usa `< soglia`, quindi
il valore corretto e10 (il precedente7ammetteva gia7, mentre il testo diceva8).
Scaglioni, importi, bonus, pesi, altri popup/obiettivi e storico fino a ottobre
restano identici. Nessuna modifica schema, catalogo, profili, RLS o trigger.

Preflight di default; applicato con `applica=true` dopo il deploy compatibile
`72ee5ee` (CI41886971509LinuxNode22verde640test,
Netlify6aeb788855eac0b0b73d8a82 online e asset/inline HTTP identici).
Rilette2670soglie10su890mesi; hash campi estranei, altri obiettivi, storico
fino a ottobre, catalogo e profili identici. Snapshot privati ignorati in
`.backup-private/accesso-bonus-20261104/`. Controlli su2670righe/890mesi/3UUID canonici,
sorgente e descrizioni personalizzate, hash di tutti i campi estranei e di
catalogo/profili; retry idempotente. `scripts/check-accesso-bonus-sql.cjs` su
PGlite0.5.13 con fixture indipendente verifica preflight/rollback/retry, confine9/10, sole due variazioni,
storico/altri popup invariati e rollback su soglia/descrizione/riga inattesa o
mutazioni degli importi/catalogo. Dipendenza QA temporanea, non runtime.

Le soglie personali dal periodo novembre 2026 sono nel core
`accessoBonusGare`. Fisso10, Luce & Gas10 e Fisso Business1 usano i pezzi
dei due negozi e il mese di firma, escludendo i reinserimenti. Dal 27/11 il
quarto requisito è 10 punti personali Extra Gara P.IVA. Il core legge la
metrica attiva `avanzamento_extra_piva` e riusa il perimetro e le regole
dell’Avanzamento P.IVA. I punti sono la somma di
`vendita_contratti.punteggio_extra_gara_totale` alla precisione di due decimali.
Per gli allarmi vale `post_vendita_controllo_allarmi.data_attivazione`.
Dashboard e PNG mostrano pezzi o punti secondo il requisito. Gli importi delle
righe restano visibili quando una soglia porta il totale a zero. La rettifica
del 27/11 non richiede scritture dati o migrazioni.

Questi override sono successivi alla replica: non rilanciare vecchi script
per sovrascrivere le configurazioni nuove. Renderer e popup reali verificati
con le configurazioni production rilette:9Fissi decurtazione/10Fissi100EUR,
bonus squadra150visibile con5SIM/totale0, tutte soglie raggiunte con10SIM/
totale300EUR. Nessun contratto, account, sessione o notifica modificati.

## Testi info gare — aggiornati04/11/2026

`aggiorna_info_gare_da_novembre_2026.sql` modifica soltanto
`compenso_regola.gara.descrizione` da novembre2026 a dicembre2100:
5metriche,13descrizioni per mese,11570UPDATE. Newline reali (`chr(10)`),
convertiti in `<br>` dal renderer esistente; riga vuota = due newline.
TIED separa le frasi; CB usa il testo compatto richiesto; Partita IVA e
Assicurazioni aggiungono BONUS DI SQUADRA; W3 aggiunge50EURperPROTECTABUSINESS.
Partita IVA conserva le soglie precedenti e W3 le due voci precedenti.

Applicato e riletto production. Impronte finanziarie senza descrizione/timestamp
identiche, e hash integrali degli altri record, dello storico fino a ottobre,
del catalogo e dei profili identici. Nessun obiettivo, importo, scaglione,
condizione, allowlist, peso o tipo di conteggio/compenso cambiato. Avanzamento e
metriche omonime esclusi dalla selezione. Nessuna migration/schema/RLS/RPC,
modifica runtime, deploy o sessione Auth. Snapshot prima/dopo solo nella
cartella ignorata `.backup-private/info-gare-20261104/`.

QA `scripts/check-info-gare-sql.cjs` con PGlite0.5.13 temporaneo: preflight e
rollback,11570sole descrizioni, retry senza riscritture, rifiuto descrizioni
personalizzate e rollback su cambi compensi/catalogo. Renderer e handler click
reali producono i5popup esatti, poi riverificati con i dati production riletti.
Il costruttore delle fixture e condiviso con `check-replica-gare-sql.cjs`.
Gli override descrittivi sono successivi alla replica: la replica originale
rileva questi nuovi testi come conflitto e non deve riportarli ai testi vecchi.

## Replica Gare Individuali — dati applicati04/11/2026

Richiesta esplicita: tutta la scheda di ottobre, non i soli tre cambi rispetto a
settembre. `replica_gare_da_novembre_2026.sql` conserva il default preflight.
Applicato/riletto production:22configurazioni per890mesi, da novembre2026 a
dicembre2100 (limite reale CHECK `gom_anno_chk`),19580INSERT. Nessuna modifica
schema/RLS/RPC/trigger o migration, cron o codice runtime; nessun deploy richiesto.
Destinatari Francesca→Vincenzo e relativa allowlist/descrizione Assicurazioni;
Matteo/Mirko e ogni altro valore obiettivo/compenso conservati esattamente.
Avanzamento Mensile escluso per conferma del proprietario.121righe preesistenti,
inclusi settembre/ottobre, catalogo e profili identici per hash prima/dopo.
Tutte le19580righe rilette uguali al modello con le sole sostituzioni autorizzate;
nessuna Francesca nei destinatari/regole futuri e nessun avanzamento futuro creato.

Solo INSERT mancanti: retry idempotente, conflitti futuri discordanti bloccanti,
nessuna sovrascrittura delle successive modifiche Admin per singolo mese.
Gli altri mesi gia configurati restano indipendenti dalle modifiche manuali.
QA isolata con `scripts/check-replica-gare-sql.cjs` e PGlite0.5.13 in `/private/tmp`:
preflight e rollback senza mutazioni, replica totale/parziale,19580righe/890mesi,
confronto integrale modello, retry e rifiuto/rollback di conflitti, sorgente
inattesa, destinatario cessato ed effetti collaterali sui profili. Nessuna nuova
dipendenza runtime. Motore JS sui valori reali novembre: TIED35=100EUR,
CB35+15=100EUR e34+16=0, Assicurazioni10punti squadra=50EURciascuno.
Lettura authenticated operatore:22righe; query mensile usa `idx_gom_anno_mese`.
Copie/hash prima e dopo soltanto in `.backup-private/replica-gare-20261104/`.

## Uscita Vincenzo —14/11/2026

Da novembre2026 e per tutti i mesi successivi Vincenzo è escluso dalle tre schede Dashboard/PNG/Target/Admin e dal Personale operativo. L'avvicendamento del02/11 sotto è superato per il suo ingresso, mentre Francesca resta nei periodi fino a ottobre. Profilo, Auth, ACL, contratti, obiettivi e snapshot planning conservati senza riassegnazioni. `configura_uscita_vincenzo.sql` imposta soltanto `profili.attivo=false,in_gara=false`, con preflight/idempotenza e impronte di tutte le altre tabelle pubbliche.

Migration `20261114085607_uscita_vincenzo_planning_cc.sql`: `CREATE OR REPLACE` delle sole funzioni INVOKER/service-only `mirox_cc_privato.presenza_v1` (CC dipendente solo da Matteo dal2026-11) e `personale_salva_mese` (pubblicazione senza alternanza obbligatoria). Nessuna modifica a tabelle, colonne, RLS, grant, trigger, appuntamenti o RPC legacy CC. Frontend/API proiettano il roster e i PDF operativi; i salvataggi recuperano dal DB i record archiviati senza riscriverli con dati del client. Applicata/riletta production14/11 come20261114090359; script dati applicato e riletto, profilo inattivo/fuori gara. Impronte2864contratti/19710obiettivi/540appuntamenti/planning/ACL/altri profili identiche; soltanto2funzioni cambiate, privilegi/trigger e advisor invariati. Build789/789 e113check SQL verdi. UI/API pubblicati14/11 con e0d8752, CI43580607391 Linux/Windows verde eHTTP verificati; nessuna nuova scrittura DB nel push. Stato nel promemoria.

## Avvicendamento Francesca / Vincenzo — dati applicati02/11/2026

`configura_avvicendamento_vincenzo.sql` conserva il default `applica=false`.
Applicato/riletto production dopo preflight e prova con rollback: Francesca
disabilitata/fuori gara, nuovo profilo `Vincenzo` per Vincenzo Di Pietro sul suo
UUID Auth `c8c45da2-0cda-41eb-86cc-0272b8baa200`, attivo/operatore/in gara,
ordine20. Copiati colore e permessi CC di Francesca;19permessi Mirox via RPC
esistente `mirox_salva_permessi_pagine`, con versione1 e audit proprietario.
Nessun alias, eliminazione o trasferimento storico; gli802contratti di Francesca
restano attribuiti al suo UUID. Impronte prima/dopo identiche su tutte le75altre
tabelle pubbliche (contratti, documenti, CC, gare, verifiche e planning); altri
profili/ACL invariati. Nessun cambio schema/RLS/RPC/trigger o credenziale Auth.
Retry idempotente solo sul risultato atteso, rifiuta profilo/ACL discordanti.
Obiettivi precedenti invariati; la replica04/11 sopra descritta configura ora novembre e i mesi successivi.
Il primo renderer pubblicato02/11 (`b1f97c2`) usava i profili attuali anche nei
periodi storici: correzione04/11 soltanto nel codice, senza riapplicare questo
script. `reportProfiles` proietta i profili canonici per mese: Francesca fino a
ottobre incluso, Vincenzo da novembre2026; account/Auth/ACL restano invariati.
Dashboard/PNG/Target/Admin condividono la decorrenza; nessun compenso per
Vincenzo prima di novembre, neppure di squadra. Nessuna migration o scrittura DB.
Replay locale read-only su322contratti: riprodotto il400EUR errato, tutte le
gare/compensi e gli avanzamenti ottobre tornano identici al renderer pre-cambio;
input ed esito solo nella cartella ignorata `.backup-private/avvicendamento-periodi-20261104/`.
Guida `docs/DEBUG_AVVICENDAMENTO_OPERATORI_2026-11-04.md`. Correzione pubblicata
04/11 `08dcedb`, CI41851792451verde e Netlify6aeb467d157b9756ead0ee3a
verificati via HTTP per SHA/asset e script inline Dashboard/Admin; nessuna
scrittura DB. Codice planning recente conservato identico.

## Seconda linea Fisso — rettifica dati applicata31/10/2026

`configura_punteggio_seconda_linea.sql` e uno script dati atomico, con preflight
di default (`applica=false`) e verifiche sulle righe attese, senza DDL/migration.
Il proprietario ha richiesto1,50 punti gara anche su tutto lo storico:
aggiornati `vendita_opzioni.punteggio_gara` e legacy `punti_base`, poi il solo
`vendita_contratti.punteggio_gara_opzione`; il trigger esistente ricalcola
totali gara e legacy e registra audit. Extra Gara P.IVA dell'opzione resta1,00.
Applicato production e riletto31/10: 1catalogo, 9contratti allineati, 7corretti
da1 a1,50 (6ottobre/1luglio), 2gia1,50 (marzo/giugno). Totali coerenti,
7audit contratti marcati `seconda_linea_2026_10_31` e1audit catalogo.
Contesto transazionale `mirox.verifica_commit` ripristinato: nessun riesame,
notifica o modifica degli stati. Fingerprint identici prima/dopo per campi
estranei, altri contratti, altre opzioni, verifiche e notifiche.
Snapshot punteggi prima/dopo solo in `.backup-private/seconda-linea-20261031/`.
SQL PGlite isolato con CHECK/audit reali: preflight senza scritture, ricalcolo,
retry idempotente e rollback su numero/stato dati inatteso o invalidazione
documentale. Harness `scripts/check-seconda-linea-sql.cjs`; nessuna dipendenza
runtime aggiunta. Nessun cambio a schema/RLS/RPC/CC, codice JS o deploy.

## Reinserimenti Fisso — migration applicata production31/10/2026

`20261031122329_reinserimenti_fisso.sql` aggiunge a `vendita_contratti`
`reinserimento_fisso_finalizzato` (boolean, default false), CHECK di coerenza e
UNIQUE parziale sull'origine per i successori finalizzati. Il nuovo trigger
`trg_vendita_finalizza_reinserimenti_fisso` su `vendita_pratiche`, tramite funzione
INVOKER/service-only, al passaggio bozza -> inviata valida origine cliente/categoria/
mese Europe/Rome/stato e la blocca, mette in KO solo l'origine idonea e abilita
il nuovo conteggio nella stessa transazione. Conserva motivo e audit dei KO gia
presenti; nuovi KO registrati in `vendita_log_modifiche`. Errori e carrelli parziali
annullano tutto. Un ulteriore tentativo puo riferirsi all'ultimo reinserimento;
UNIQUE impedisce due successori finalizzati della stessa origine.
Backfill delle sole pratiche Fisso gia inviate, previa validazione dello storico;
applicata come `20261031123549`. Backfill di 3 flag, origini gia KO invariate. SELECT31/10: 3 reinserimenti Fisso
inviati nello storico, tutti con origine gia KO; 2 a ottobre, validi non-FTTC,
2,50 punti complessivi recuperati dal nuovo mensile. Nessun nominativo nei file.
Nessun cambio a tabelle/RPC/policy CC, RLS o privilegi delle tabelle esistenti.
Migration applicata prima del codice che seleziona il nuovo flag. Il contesto
transazionale `mirox.verifica_commit` protegge il solo aggiornamento del flag e
viene ripristinato prima degli altri trigger: nessuna invalidazione documentale.
Fingerprint prima/dopo identici per contratti (esclusi flag/updated_at), verifiche,
notifiche e schema/colonne/policy/trigger CC. Nuova funzione INVOKER, EXECUTE solo
service_role; CHECK e indice UNIQUE validi. Advisor sicurezza7categorie invariate,
nessun nuovo rilievo; performance solo variazione101->100 indici inutilizzati.
CLI `supabase migration new reinserimenti_fisso` fallisce prima del comando su
telemetry EPERM: usato timestamp UTC reale, come fallback gia documentato.
Verifica PostgreSQL WASM isolata: backfill, atomicita, retry, tentativi successivi,
duplicati, upload abortito, stati concorrenti, carrello annullato e ACL/RLS:
`NODE_PATH=/private/tmp/mirox-reinserimenti-qa/node_modules node scripts/check-reinserimenti-fisso-sql.cjs`.

Rilascio completato31/10: codice `f9b6476`, CI41201937570 e Netlify
6ae5e106dec3fe1281bcb3f2 verificati. Core e script inline pubblici identici, API
401 senza JWT; nessun test cliente, verifica o invio email avviati.

## Planning personale — migration applicata production29/10/2026

Chiusure dal 05/12/2026. Il rendering usa il flag `closed` già presente nei documenti JSONB per mostrare il trattino. Nessuna migration o riscrittura di dati.

Rettifica del 05/12/2026. Il fallback applicativo per la configurazione di Matteo usa la fascia 09:00–12:00 da lunedì a sabato. Le fasce ordinarie di tutto dicembre sono aggiornate nella bozza UI dal 1° del mese e persistono con la RPC versionata di salvataggio o approvazione. Nessuna migration.

Rettifica del 04/12/2026. La nuova fascia base di Matteo si usa come fallback in assenza di configurazione salvata. I nuovi giorni possono conservare `regularSlots` nel JSONB per il confronto con le fasce ricorrenti. I documenti precedenti rimangono validi e usano la configurazione disponibile come riferimento. La rettifica dei sabati ordinari di novembre è proposta nella bozza Admin e segue versionamento, audit e approvazione esistenti. Solo lettura di produzione per la diagnosi, nessuna migrazione o scrittura diretta.

Debug sessione CC05/11: sola esposizione del client esistente come `window.db` nella configurazione frontend CC, per autenticare MiroxApi. Nessuna migration o modifica DB/turni/flag; filtro e trigger invariati. Diagnostica read-only: planning versione8 con Vincenzo offsite solo9–10;11novembre24slot sia SQL sia API pubblica,12novembre24.649test e regressione integrazione pagine reali verdi. Fonte `docs/PLANNING_PERSONALE.md`.

Integrazione CC autorizzata04/11, **migration applicata production20261104220255**: `20261104214454_cc_disponibilita_planning.sql` aggiunge schema privato `mirox_cc_privato`, motore puro `presenza_v1(jsonb,timestamp,timestamp)`, RPC INVOKER/service-only `mirox_cc_slot_disponibili_v1(date)` e trigger `trg_mirox_cc_planning` su nuovi appuntamenti confermati/spostamenti/riattivazioni/cambi durata. Le RPC legacy, RLS, colonne e dati condivisi restano invariati. Il trigger e' DEFINER soltanto per leggere il planning privato al confine DB, con search_path vuoto, nessun EXECUTE ai client e controllo profilo autenticato attivo; SHARE lock del planning sincronizza la lettura con la pubblicazione, inclusa la prima del mese. Nessuna esposizione dei JSON Personale agli operatori o al pubblico. Il filtro restituisce solo slot gia consentiti dal motore storico, interamente coperti da Matteo e Vincenzo nel pubblicato (ID stabili, Europe/Rome, assenze/riposi/chiusure/offsite sottratti). Senza approvazione del mese mantiene la disponibilita storica, senza fallback su errori. `offsite` boolean opzionale nel JSONB, normalizzato false sui vecchi documenti, modifica UI senza DDL su planning; ore e PDF conservati. Nessun cron o sincronizzazione dei blocchi.90verifiche SQL isolate+133confronti replay reale privo di note/causali/clienti;648test e DOM verdi. Conferma esplicita sul DB condiviso e push ricevute04/11; schema/trigger/grant riletti, impronte appuntamenti/planning/profili/RPC/policy/trigger storici identiche, advisor sicurezza invariati; pubblicazione verificata online04/11; guida `docs/PLANNING_PERSONALE.md`.

Aggiornamento sviluppato02/11/2026, push autorizzato04/11: dettagli giornalieri condivisi (`details`, massimo500caratteri) separati dalla nota interna. Modificabili nel dettaglio Admin, visibili nel calendario Admin, nelle Indicazioni del proprio planning pubblicato e del PDF personale; nessuna esposizione di note interne/codici/causali o dettagli altrui. Campo assente nei mesi precedenti normalizzato a stringa vuota; JSONB esistente, nessuna migration o scrittura production. Orari liberi anche fuori apertura per formazione, parser tollerante a ore senza zero iniziale, punto/colon, trattini copiati e separatori ; , / o nuova riga, salvataggio canonico HH:mm. Sovrapposizioni/inversioni/orari inesistenti restano vietati; nessuna conversione automatica in straordinari. Dettagli nel PDF con righe ad altezza misurata e continuazioni; collettivo e scheda ore conservano il perimetro precedente. Push richiesto04/11, verifiche di rilascio in docs/STATO_LAVORO.md.

Aggiornamento online01/11 giorni estesi e testo centrato nei PDF personali: sola
presentazione nel renderer, nessuna modifica schema/RPC, dati o migration.

Aggiornamento online01/11 intestazioni e caratteri dei PDF personali: cognomi confermati
nel solo renderer, nessuna rinomina dei profili o variazione a snapshot, schema/RPC o dati.

Aggiornamento online01/11: sola annotazione `Mezza giornata` nei PDF personali di
Matteo/Vincenzo; nessuna variazione schema, RPC, dati o conteggi e nessuna migration.

`20261029200010_personale_planning.sql` aggiunge esclusivamente tre tabelle nuove:
`personale_planning_config` (roster/orari/account e versione),
`personale_planning_mesi` (mese/versione/bozza/snapshot pubblicato),
`personale_planning_audit` (autore UUID, mese/versione/azione/data).
RLS abilitata e privilegi PUBLIC/anon/authenticated revocati su tabelle e RPC;
`personale_salva_config` e `personale_salva_mese` sono INVOKER/service-only,
admin attivo riletto, CAS con errore40001 e audit/pubblicazione nella stessa transazione.
Collegamento logico al profilo esistente, nessuna modifica o FK su profili/CC,
nessun seed di account o associazione automatica. Configurazione iniziale tramite UI.
Collaudo SQL PostgreSQL WASM isolato riuscito: ACL/RLS, RPC, ruolo, conflitti,
snapshot e audit. Applicata production come20261029210434 dopo richiesta di push;
privilegi/RLS/RPC riletti e tabelle inizialmente vuote. Tabelle condivise invariate.
Advisor sicurezza: stesse7categorie, sole3INFO RLS senza policy attese;
performance: solo nuovo indice audit inutilizzato. Deploy verificato online29/10. Dettagli: [Planning personale](../docs/PLANNING_PERSONALE.md).
Debug29/10: migration invariata, ricollaudata isolata; corrette UI e PDF, inclusa
la conservazione del documento/versione CAS dopo caricamento mensile fallito.
Nessun nuovo DDL o applicazione production per il planning.

## Compilatore Malpractis — catalogo applicato13/11/2026

`20261113101731_compilatore_malpractis.sql`, applicata/riletta production13/11 come `20261113102548`: INSERT idempotente della sola pagina `compilatore_malpractis` in `mirox_pagine` (catalogo da19 a20). Nessun UPDATE ai permessi utenti o seed automatico, nessuna modifica a dati anagrafica, CC, RLS, trigger, RPC, bucket o schema. Un record discordante causa rollback. Admin sempre ammessi; abilitazioni operatori esplicite dal pannello esistente. Applicata prima del codice compatibile, su richiesta di push di tutto;19righe catalogo precedenti e9ACL identiche per hash. Il rilascio iniziale generava senza archivio; la successiva estensione storico è descritta sotto.

La CLI `migration new compilatore_malpractis` è stata tentata e ha fallito con EPERM sulla telemetria del profilo; file creato localmente con timestamp corrente. `scripts/verifica-permessi-pagine-sql.js` applica estensione e retry in PGlite: confronto integrale ACL/catalogo precedente/policy, matrice20pagine e salvataggio/revoca/audit;566verifiche verdi. Catalogo e ACL production riletti prima/dopo durante la preparazione del rilascio; nessuna assegnazione utente modificata.

## Storico Malpractis — estensione 13/11/2026

`20261113111030_malpractis_storico.sql` (generata con CLI e spostata in database come convenzione): crea soltanto `malpractis_generati` e bucket privato `malpractis-files` PDF5MiB. Registro con snapshot JSON, hash richiesta/PDF, autore login, filename/path e data; UUID di richiesta PK evita duplicati sui retry. Indici data/id e autore FK verso profili senza modificarla. RLS attiva, revoca PUBLIC/anon/authenticated e privilegi service_role limitati a SELECT/INSERT. Nessuna policy browser nel bucket, nessuna modifica a Storage policy esistenti, ACL, CC/anagrafica o dati storici. Nessun backfill: i PDF generati prima dell’archivio restano solo quelli scaricati dall’operatore.

Storico globale per gli abilitati Malpractis, listing senza snapshot/path; dettagli duplica e signed URL300s solo da Function con ACL fresca. `scripts/verifica-malpractis-storico-sql.js` verifica isolatamente RLS/grant/INSERT/UPDATE-DELETE negati/bucket/rollback e conservazione di profili/bucket/policy precedenti (14check). Applicata/riletta production13/11 come `20261113111917` prima del codice compatibile, su richiesta storico+push. Archivio vuoto, privilegi/RLS corretti; fingerprint colonne esistenti/policy/bucket precedenti/profili e conteggi anagrafica/disdette identici. Advisor warning/errori invariati; solo INFO RLS senza policy sul nuovo registro server-only (atteso).

Centratura CF/P.IVA13/11: versione rendering dei nuovi documenti `ask-03-2020-v3`; stessa struttura del registro e bucket, nessuna migration/backfill o riscrittura dei PDF esistenti. Per ottenere la versione corretta si usa Duplica dati e una nuova generazione.

Rettifica rivenditore13/11: i nuovi PDF `ask-03-2020-v4` riportano KONA TECH SRL. Nessuna migration o riscrittura dei documenti archiviati; i nuovi PDF si ottengono con Duplica dati.

## Permessi pagine Mirox — migration applicata 27/10/2026

La query Admin usa le colonne esistenti `nome`/`username` di profili, senza
richiedere una colonna email o modificare la tabella condivisa.

Migration sorgente CLI `20261027221833_permessi_pagine_mirox.sql`, applicata
in production con versione registrata `20261027224328` dopo consenso esplicito:
catalogo `mirox_pagine`, ACL `mirox_permessi_utente` con FK a profili, audit
`mirox_permessi_audit` e RPC invoker/service-only `mirox_salva_permessi_pagine`.
RLS ON e privilegi minimi sulle tre tabelle nuove; salvataggio admin validato,
versione ottimistica, lock e audit atomico. Seed tutte le 19 pagine per i profili
esistenti; nuovi utenti/pagine negati in assenza di true esplicito.
Helper interno `mirox_private.can_pages(text[])` vincolato all'identita corrente,
search_path vuoto, schema privato. Policy AS RESTRICTIVE additive sulle risorse
vendita e Storage, viste pubbliche report/storico invoker con gate modulo;
storico legge aggregazione privata autorizzata per conservare le UNION CC.
Nessuna modifica a schema/RLS/RPC/trigger di profili o tabelle CC condivise.
Verificati19pagine/7ACL tuttetrue/0audit,84policy restrittive e privilegi;
profili/permessiCC/schema/RLS/trigger condivisi e RPC esistenti identici allo
snapshot precedente. Advisor sicurezza/performance7->7, nessun nuovo rilievo.
Operatore e identita senzaACL verificati in READONLY/ROLLBACK, nessun dato
cliente modificato. Procedura, limiti dati condivisi e signed URL gia emesse:
[`docs/PERMESSI_PAGINE.md`](../docs/PERMESSI_PAGINE.md).

Il filtro della dashboard applica le stesse ACL agli URL pubblicati con o senza
`.html`. Le scorciatoie CC usano `profili.pagine_accessibili` e il Planning usa
il collegamento account/dipendente già verificato dall'API. Correzione frontend.

## Verifica Energia e import WindTre condiviso

**Flusso solo CSV.** `20261118223152_energia_verifica_solo_csv.sql` elabora in `vendita_energia_importa_csv` le pratiche Energia inviate e in **IN ATTESA CSV**. Usa il POD/PDR già registrato e salva numero H e tipo K nella stessa transazione della fonte. Una corrispondenza univoca produce **IN ATTESA VERIFICA**. Un punto assente, un conflitto o dati incompleti producono **DA VERIFICARE** con `vendita_energia_verifiche.nota_csv`, leggibile tramite la RLS Verifica esistente. `tipo_pratica_csv` e prova del numero/punto restano riservati; il tipo è proiettato da `tipo_pratica_energia` sotto ACL e RLS del contratto. Il registro pregresso continua a servire i valori storici.

La migrazione ferma i due percorsi OCR legacy, lascia disponibili per il prossimo CSV i precedenti esiti automatici negativi e conserva gli esiti manuali e le prove già pronte. L’import consuma la scelta manuale **IN ATTESA CSV** quando la elabora e conserva gli altri override manuali. Un file identico può elaborare nuove pratiche in attesa. L’ordine di lock è contratto poi fonte, come nella conferma. Il trigger di modifica manuale invalida il riscontro al cambio effettivo di POD/PDR o numero. L’Ex Fornitore resta facoltativo e gli allegati si controllano a mano. L’inizializzazione L&G usa il riscontro fiscale esistente, la fonte più recente o l’esito compatibile salvato nel riscontro. Collaudare e applicare la migrazione prima del rilascio applicativo.

Applicata e riletta il 18/11 in produzione come `20261118224831`. L’intervento una tantum `ripristina_attesa_csv_energia.sql` è stato provato in rollback e poi applicato con l’impronta del salvataggio privato. Ha ripristinato 53 pratiche inviate pendenti in **IN ATTESA CSV**, svuotando 45 numeri e 49 ex fornitori. Le impronte di POD/PDR, altri campi contrattuali, allegati, 468 righe L&G, fonte, esiti e tipi storici coincidono. Il nuovo CSV viene caricato manualmente dal titolare.

**Selezione dei duplicati del 19/11.** `20261118230401_energia_csv_screma_duplicati.sql` modifica il percorso sincrono Energia. Il parser trasmette le varianti per POD/PDR con data, tipo e stato originali, mantenendo l’aggregazione degli esiti L&G. `mirox_private.energia_scegli_proposta` service-only applica progressivamente il giorno di inserimento Mirox in Europe/Rome confrontato con la data della colonna M, il fiscale E o F per cluster, e l’esclusione `Annullato` in X. Ogni passaggio scatta con più righe. Se si arriva a zero o restano duplicati, salva una nota e **DA VERIFICARE**. La nuova importazione riprende anche gli esiti automatici da verificare, conservando gli override manuali. La coppia proposta–POD/PDR deve rimanere univoca tra le pratiche Mirox, anche nello stesso invio.

Applicata il 19/11 e riletta come `20261118231007`. Su produzione verificati in sola lettura l’esclusione dell’annullato, il grant service-only, 42 tipi già disponibili e 10 esiti automatici pronti al riesame sul prossimo CSV.

**Data Firma obbligatoria e stato Errore CSV del 20/11.** `20261120102022_energia_data_firma_errore_csv.sql` estende il CHECK di `vendita_energia_verifiche.stato` a `errore_csv` e richiede `nota_csv` non vuota per tale stato. Il primo abbinamento richiede punto e giorno di firma M anche per righe singole. Il giorno Mirox corrisponde a `data_contratto` con fallback `created_at` in Europe/Rome. Il nuovo stato è scritto dall’import e riesaminato al successivo CSV in assenza di override. Le sole righe pendenti con precedente errore CSV identificato da `motivo_csv` e `nota_csv` vengono riclassificate. Le prove pronte, la revisione successiva e le note manuali conservano il loro percorso. Il contatore pubblico dell’import è `errore_csv`, con il vecchio campo `da_verificare` mantenuto per i client precedenti. Applicata in produzione come `20261120121655` prima del deploy. Il preflight ha trovato zero errori da riclassificare dopo il reset e la rilettura finale ha confermato le 56 pratiche di novembre in attesa CSV.

**Reset novembre2026 del 20/11.** `ripristina_attesa_csv_energia_novembre_2026.sql` è uno script dati con rollback predefinito, lock e impronta del salvataggio privato. Applicato e riletto in produzione: per le 56 Energia inviate di novembre azzera 50 numeri, ricrea 56 riscontri in attesa, azzera 20 decisioni manuali, riapre 30 verificati e rimuove 30 righe Controllo L&G, ricreate dal trigger ordinario solo dopo la nuova conferma. Verificate le impronte dei dati fuori perimetro, degli allegati, della fonte e del registro tipi. Rilettura finale con 56 bollette e 39 gestori uscenti conservati.

**Formato dell’export.** La Function normalizza le date italiane con anno a due cifre in 2000–2099 prima di passare le varianti alla RPC esistente. Punti espressi in notazione scientifica provocano HTTP 400 prima della transazione, con riferimento alla riga. Schema, fonte CSV e tabelle operative non richiedono una migrazione per questa correzione.

**Conferma da Da verificare del 01/12.** Applicare `20261201103645_energia_conferma_da_verificare.sql` prima del deploy. Sostituisce il corpo di `vendita_energia_pronta`, INVOKER e riservata a `service_role`. Con prova CSV valida per POD/PDR e numero correnti, lo stato manuale Da verificare consente la conferma. In attesa CSV resta bloccante. La migrazione conserva dati, privilegi e trigger esistenti. La conferma esplicita apre Controllo L&G e rimuove lo stato transitorio con i trigger ordinari.

**Riscontro manuale del 01/12.** `20261201113938_energia_conferma_riscontro_manuale.sql` estende `vendita_energia_pronta` con l’esito manuale In attesa verifica per punto e numero salvati, anche su riscontro CSV assente o in errore. La funzione confronta i valori normalizzati della conferma con quelli persistiti. Il trigger esistente che invalida il CSV dopo una modifica manuale invalida anche il solo esito manuale favorevole dopo una modifica effettiva di punto o numero. Il rilascio sostituisce le due definizioni in una transazione e conserva le righe storiche. Alla conferma esplicita si applicano i trigger ordinari di Controllo L&G e pulizia dello stato transitorio.

### Coda webhook Energia per Grokbot

`20261130083130_energia_webhook.sql` aggiunge `vendita_energia_webhook`, con RLS attiva, privilegi di tabella e RPC riservati a `service_role`. `vendita_energia_importa_csv_con_webhook` chiama la RPC di import preesistente e accoda nella stessa transazione solo su successo. Conta le righe normalizzate e la coda complessiva delle pratiche Energia inviate con contratto da controllare ed esito effettivo `in_attesa_verifica`, considerando l’esito manuale quando applicabile. La tabella conserva esclusivamente UUID di account e consegna, timestamp, conteggi e stato di consegna.

Un indice univoco parziale ammette un solo evento ancora senza tentativi per account. Un nuovo import aggiorna i dati e l’invio previsto a 5 minuti dal completamento. `vendita_energia_webhook_claim` assegna il prossimo lavoro con `FOR UPDATE SKIP LOCKED`, riserva un tentativo e genera il token di lease. `vendita_energia_webhook_finish` usa quel token per scartare risposte di worker obsoleti e pianifica 30 secondi o 2 minuti dopo l’errore. Chiude la riga su successo o al terzo tentativo. Se un’esecuzione si interrompe, il lavoro torna disponibile dopo il lease, senza superare tre tentativi. L’esito storico si consulta nei log Functions dal correlativo UUID, incluso nei tre possibili POST come `Idempotency-Key`.

Migrazione applicata in produzione come `20261130083944` prima del rilascio applicativo. La coda nasce vuota e a webhook spento gli import usano la RPC storica. I test sintetici del percorso e della migrazione si eseguono con `node --test tests/energia-webhook.test.js` e `node scripts/check-verifica-energia-sql.cjs` con PGlite disponibile.

### Upload Energia con bolletta e unicità giornaliera19/11

`20261119173949_energia_upload_bolletta_duplicati.sql` aggiunge il marker `energia_chiave_giornaliera_protetta` ai contratti e un indice univoco parziale sulla coppia giorno di `created_at` in Europe/Rome e POD/PDR normalizzato. Il trigger privato protegge i nuovi inserimenti Energia con punto valido e i cambi di chiave per i contratti inseriti oggi. Consulta anche le righe precedenti alla migrazione tramite l’indice del punto normalizzato esistente. Le chiavi già presenti conservano righe e valori. La RPC `vendita_energia_punto_caricato_oggi` è INVOKER, service-only e restituisce un booleano. Il trigger DEFINER ha search path vuoto e controlla il punto anche sulle scritture sottoposte a RLS. La finalizzazione della bozza esige la bolletta per ciascun contratto Energia.

La correzione applicativa del 21/11 crea le bozze composte solo da contratti Energia con `vendita_pratiche.identita_verifica_upload = NULL`. La rilettura dell’anagrafica per confrontare la ricevuta resta riservata ai carrelli con almeno un contratto soggetto al controllo. La colonna esistente ammette già `NULL`.

Migrazione applicata prima del codice e riletta il 19/11 come `20261119175643`. La bonifica separata, dopo il deploy, ha interessato i soli `vendita_documenti.tipo_documento='documento_identita'` associati a contratti Energia `da_controllare` e pratiche `inviata`. Preflight con rollback, riesame delle righe sotto lock e `mirox.verifica_commit` locale alla transazione. Scollegati 35 record e rimossi i 35 oggetti esclusivi tramite Storage API. Riletti 35 contratti, 35 bollette, 368 PDF d’identità dei verificati, zero associazioni o oggetti residui nel perimetro.

**Evoluzione delle migrazioni precedenti.**

`20261118142349_verifica_energia_csv.sql` aggiunge tre tabelle RLS. `vendita_energia_csv` conserva impronta, versione, data e autore dell’ultima fonte valida. `vendita_energia_csv_righe` indicizza i campi normalizzati necessari. `vendita_energia_verifiche` conserva fase, motivo, correzione POD/PDR, revisione documentale, fonte e lease per ogni contratto. La sola ACL Verifica Contratti legge ID, fase, motivo, POD/PDR precedente e data CSV. Prove, righe CSV e RPC restano riservate al servizio.

La migrazione popola **in_attesa_csv** per le sole Energia inviate e tecnicamente `da_controllare`, compresi gli snapshot legacy risolti per categoria. La UI applica lo stesso stato alle nuove pratiche. `vendita_energia_riscontra` verifica revisione, versione CSV, cliente e allegati e salva i tre dati Energia e **in_attesa_verifica** nella stessa transazione. Il passaggio finale a `controllato` richiede la prova ancora valida. La sostituzione della bolletta invalida il riscontro. L’assegnazione della medesima PC alla medesima fornitura è protetta tra pratiche concorrenti.

`vendita_energia_importa_csv` serializza fonte e aggiornamenti L&G, rispetta `esito_manuale_bloccato` e registra la data del caricamento effettivo. Alla conferma della pratica il nuovo controllo post-vendita eredita l’esito già disponibile. Le verifiche SQL isolate si eseguono con `scripts/check-verifica-energia-sql.cjs` e PGlite.

Migrazione applicata e riletta in produzione il 18/11/2026 come `20261118150835`. Verificate 53 pratiche pendenti in **IN ATTESA CSV** e zero righe fuori perimetro. Le impronte dei contratti e degli esiti L&G preesistenti coincidono con quelle del preflight. Le tre nuove tabelle hanno RLS attiva e il registro CSV parte vuoto.

La correzione `20261118152048_energia_csv_sostituzione_fonte.sql`, applicata in produzione come `20261118154050`, aggiunge `fonte_id` con FK all’indice privato e associa l’eventuale storico alla fonte corrente. Sotto lo stesso lock, l’import elimina soltanto le righe della versione sostituita. La protezione PostgREST contro le cancellazioni senza filtro resta attiva. L’RPC conserva firma e permessi. Primo import, sostituzione e retry verificati in transazione annullata.

`20261118170605_energia_priorita_riscontri.sql`, applicata il 18/11 come `20261118184507`, aggiornava la coda del precedente lettore a due dati.

`20261118190202_energia_conferma_punto_gestore.sql` estende `vendita_energia_verifiche` con la fase **da_verificare**, le cause separate e la prova riservata del gestore. `vendita_energia_riscontra` usa il POD/PDR già memorizzato per cercare la proposta nella versione CSV corrente, verifica CF/P.IVA e serializza l’assegnazione della stessa proposta allo stesso punto. Salva atomicamente ciascun dato riscontrato, anche in presenza di un errore dell’altro. Il percorso manuale con autore può correggere il POD/PDR. Lo stato **in_attesa_verifica** e il trigger di conferma richiedono ancora entrambe le prove. Il primo CSV assente permette di salvare il gestore e continuare ad attendere il file. Le cause sono leggibili con la stessa RLS; la prova e le RPC restano riservate al servizio.

Applicare la migrazione prima del deploy. La firma di coda precedente restituisce NULL, i token in corso vengono invalidati e `vendita_energia_prossimo_gestore` prende in carico le pratiche usando lo stesso lock e lease. Le prove complete e gli esiti L&G storici restano validi. Il nuovo CSV riesamina le pratiche Energia incomplete, con riuso della prova del gestore sullo stesso documento. La sostituzione della bolletta impone una nuova lettura del gestore. Validata localmente con PGlite.

`20261118200410_energia_ocr_ia_esiti_manuali.sql` estende l’archivio degli esiti manuali per Energia con **in_attesa_csv** e **in_attesa_verifica**. L’RPC esistente controlla categoria, versione e nota obbligatoria in **da_verificare**. Esito manuale separato dalla prova, che resta corrente e obbligatoria per confermare. Scelta manuale rossa o in attesa CSV blocca la conferma anche quando la preparazione automatica è completa. RLS e grant invariati. Al rilascio, dopo aver verificato il worker nuovo, si riaccodano le sole pratiche Energia inviate e pendenti con `motivo_fornitore` di lettura, gestore non riscontrato, esito automatico e lease assente o scaduto. L’operazione invalida la sola revisione del lavoro con il CSV già acquisito e conserva gli esiti manuali.

`20261118213626_energia_modifiche_manuali.sql` aggiunge `vendita_energia_verifiche.numero_manuale`, riservato al servizio. Il trigger `energia_registra_modifica_manuale` aggiorna prove e lease nella stessa transazione della modifica da Verifica su una pratica Energia inviata e pendente. La RPC riscontra un numero manuale sul CSV corrente con gli stessi vincoli di cliente, punto e univocità tra contratti. Se la proposta non coincide, indica `csv_numero_diverso` e conserva il numero digitato. Il gestore manuale è legato al contesto della bolletta. I verificati mantengono stato ed esito post-vendita aggiornando solo dati contrattuali; il campo assicurazione non invalida il riscontro. Migrazione prima del rilascio applicativo.

**Tipo pratica Energia.** `20261118215435_energia_tipo_pratica_csv.sql` aggiunge `mirox_private.energia_tipi_csv`, con RLS e accesso diretto limitato al servizio. La chiave usa proposta, POD/PDR e impronta SHA‑256 del fiscale normalizzato. `vendita_energia_importa_tipi(jsonb)` è riservata al servizio, serializza gli import con lo stesso lock della fonte condivisa ed è idempotente a parità di dati. `vendita_energia_importa_csv` richiama la RPC nella propria transazione, anche al retry di una fonte già nota. Controllo L&G usa `gestisci-controllo-lg/import_tipo_pratica` con la sua ACL e conserva il flusso preesistente degli esiti. I tipi acquisiti per chiavi assenti dai caricamenti successivi restano disponibili.

Il campo calcolato `vendita_contratti.tipo_pratica_energia` legge il tipo ai valori correnti della pratica inviata, con ACL Verifica o Controllo L&G e RLS del contratto. In assenza di numero serve una proposta univoca per fiscale e POD/PDR senza una pratica concorrente. Per il pregresso con punto assente da uno dei lati, si usa il fiscale con la sola proposta univoca. Un tipo discordante o un abbinamento incerto resta vuoto. La seconda migrazione `20261118220930_energia_tipo_pratica_ricerca.sql` ottimizza la lettura del campo con query separate per riscontro puntuale e fallback legacy.

Migrazioni applicate e rilette 18/11 come `20261118220440` e `20261118221012`. Backfill dal CSV fornito: 599 righe, 645 chiavi di riscontro, 474/523 pratiche Energia classificate (429 verificate con controllo L&G e 45 in attesa). Salvati solo i tipi, con impronte di contratti, controlli L&G, esiti manuali, verifiche e fonte CSV corrente identiche nella transazione. Lettura autenticata verificata. Il campo richiede il rilascio dei due moduli per comparire nell’interfaccia.

## Stati manuali in Verifica Contratti

Migrazione sorgente `20261111131639_vendita_note_stato_verifica.sql`, applicata in produzione l’11/11 come `20261111133257`. Aggiunge `motivo` e `versione` alla tabella degli stati manuali. Il vincolo motivo/stato è `NOT VALID` per conservare gli esiti preesistenti privi di nota e controlla subito inserimenti e modifiche. I nuovi Da verificare richiedono 1–2000 caratteri. Da confermare usa `NULL`. La RPC INVOKER a sette argomenti controlla versione del contratto e dell’esito, aggiorna stato e motivo atomicamente e gestisce i retry della stessa scrittura. La firma precedente restituisce un conflitto con invito a ricaricare. SELECT delle nuove colonne segue la RLS esistente. Approvazione e riapertura usano la pulizia già presente.

Verifiche isolate ripetibili con `NODE_PATH` contenente PGlite0.5.13 e LinkeDOM0.18.12, senza dipendenze runtime aggiunte al CRM.

```sh
NODE_PATH=/private/tmp/mirox-verifica-note-qa/node_modules node scripts/check-verifica-note-sql.cjs
NODE_PATH=/private/tmp/mirox-verifica-note-qa/node_modules node scripts/check-verifica-note-dom.cjs
```

Le quattro schede In Attesa suddividono la lista nel frontend tramite `categoria_snapshot` e, se necessario, `categoria_id` risolto nel catalogo. Il filtro Esito usa lo stato manuale già letto insieme ai contratti. Una riga senza stato manuale corrisponde all'opzione In attesa.

`20261110102143_vendita_stati_verifica_manuale.sql` aggiunge una riga opzionale per contratto, con stato operativo, ultimo autore e timestamp. RLS consente la sola lettura di ID e stato per contratti pendenti visibili agli utenti con accesso a Verifica Contratti. La RPC INVOKER `vendita_imposta_stato_verifica_manuale` è riservata a `service_role` e verifica lo stato operativo atteso e la versione del contratto. L’aggiornamento riguarda soltanto la tabella separata. Un trigger elimina la riga alla conclusione del controllo e la FK elimina la riga insieme al contratto. Le righe storiche e i nuovi contratti partono senza riga. Migrazione applicata e riletta in produzione il 10/11/2026, versione `20261110102749`. RLS, grant, trigger e assenza di righe iniziali verificati.

## Verifica diretta Assicurazioni e Allarmi (30/11/2026)

Applicare `20261130222718_verifica_diretta_assicurazioni_allarmi.sql` prima del deploy. Il trigger `trg_verifica_al_invio`, con funzione INVOKER riservata a `service_role`, completa i contratti delle due categorie nel passaggio `bozza` → `inviata`. L’aggiornamento precede l’accodamento documentale e popola i due controlli post-vendita tramite i trigger esistenti. Un errore annulla invio e aggiornamenti nella stessa transazione.

La migrazione completa anche le righe di queste categorie già inviate e ancora in stato `da_controllare`, risolvendo la categoria tramite l’ID di catalogo. Conserva allegati, esiti di post-vendita già registrati, date di attivazione, pagamenti, punteggi e verifiche documentali storiche. Gli stati manuali transitori seguono la pulizia ordinaria al passaggio a `controllato`. Il dettaglio dei Verificati legge i campi pagamento già presenti in `vendita_contratti`. La migrazione aggiunge soltanto la funzione e il trigger, con i privilegi della funzione.

## Verifica automatica contratti (27/10/2026, migration applicata)

Il pannello di collaudo è scollegato dalla pagina Verifica Contratti dal 10/11/2026. La pagina mostra gli stati di verifica manuale. La rimozione dalla UI conserva le tabelle private, lo storico e la configurazione del servizio.

`20261027172616_verifica_automatica_contratti.sql`, generata con CLI: sei tabelle
private `vendita_verifica_config`, `vendita_verifiche`, `vendita_verifica_csv`,
`vendita_verifica_esecuzioni`, `vendita_verifica_documenti`, `vendita_verifica_notifiche`.
RLS ON e grant soltanto service_role, RPC nuove INVOKER con search_path vuoto e
EXECUTE revocato a PUBLIC/anon/authenticated. Nessun cambio a tabelle/RLS/RPC CC
né schema/trigger anagrafica: quest'ultima è solo letta e bloccata FOR SHARE nel commit.

Nuovi trigger su sole vendita_contratti/vendita_documenti/vendita_pratiche per
invalidation e registrazione turno21:00Europe/Rome; esiti separati per compatibilità
stato_controllo e trigger post-vendita. Claim2worker/lease12min, commit+audit+outbox
atomici, CAS/revisioni e sorgenti concorrenti bloccanti. Attribuzione sistema:
controllato_da NULL, nota e audit dedicati. Cache per SHA256+modello+prompt;
CSV originale e righe non esposte al browser. Firma alla data effettiva, ICCID
in evidenze private, nessuna nuova colonna ICCID sul contratto. Stato L&G e
ultimo_csv_upload_at non modificati dal nuovo upload verifica.

Default configurazione **collaudo**: nessun contratto approvato o email inviata.
Test PostgreSQL in memoria con `scripts/verifica-automatica-sql.js`: grant,
claim, collaudo, allegato/CSV/anagrafica concorrenti, rollback patch, idempotenza,
riapertura, riesame e dedupe. Migration applicata production27/10, registro
`20261027172616`; nome file allineato alla versione Supabase dopo generazione CLI.
Sei tabelle RLS/grant e sei RPC INVOKER riletti: anon/authenticated senza accesso.
Configurazione collaudo,31lavori registrati, zero esecuzioni/notifiche; impronta
degli stati dei2720contratti identica prima/dopo, nessun dato contratto modificato.
Guida: [Verifica automatica](../docs/VERIFICA_AUTOMATICA_CONTRATTI.md).

Diagnosi elenchi27/10: con SET LOCAL ROLE authenticated,2720contratti visibili,
zero pratiche e zero risultati con inner join (RLS pratiche senza SELECT).
Correzione solo frontend, query senza join pratica e guardia caricamenti; nessuna
nuova migration/policy/grant o modifica dati.31da_controllare/2689controllati presenti.

Preparazione collaudo diurno28/10, pubblicata84bb310: nessuna modifica schema, trigger,
permessi o dati production. Lettore tool a schema + testo PDF per pagina, cache
con versione lettore esplicita oltre a modello/prompt/hash byte. I collaudi
restano senza patch contratto o notifiche; storico affidato al proprietario.
SQL isolato riconferma grant/claim/CAS/rollback e assenza effetti del collaudo.
Letture live SQL/REST riprese alle22:15 del27/10 dopo passaggio Nano->Micro
effettuato dal proprietario; modalità collaudo riconfermata,0verifiche in corso
e0notifiche verifica. Nessuna modifica schema/dati o attivazione dall’assistente.

Controllo successivo 27/10 alle 22:45: proprietario conferma Small e upgrade;
PostgreSQL 17.11 (build Supabase 17.11.0.003) confermato SQL/metadati, progetto
ACTIVE_HEALTHY e Auth/REST HTTP200 in circa 0,4s. Modalità collaudo confermata,
zero verifiche in corso e zero notifiche verifica. Test completi sui nuovi
contratti previsti il 28/10; consumo IO da misurare. Dettagli nel rapporto
`docs/INCIDENTE_ACCESSO_REPORT_2026-10-27.md`.



### Email anche nel collaudo assistito (28/10/2026, attivo)

Reload ora invia a `mirko.piasenti@gmail.com`, come Professional Cloud; i problemi
restano a `mirko.piasenti@mail.com`. Nuove colonne private configurazione
`email_collaudo` (default false) e `email_collaudo_at` delimitano l’abilitazione.
Con modalita collaudo e flag attivo: mail problemi per nuovi collaudi richiesti
con esito Da verificare e revisione/anagrafica correnti; Reload/Cloud dopo conferma
assistita tracciata nell’audit e collegata all’esecuzione conforme. Solo eventi
successivi all’abilitazione: nessun recupero massivo dei vecchi test. Attesa CSV
senza mail problemi; dedupe condivisa con la modalita attiva. Reload in coda non
inviato aggiornato al nuovo destinatario; gli invii incerti restano da riconciliare.
RPC `vendita_verifica_accoda_email_collaudo` INVOKER/search_path vuoto e service-only,
senza schema/RLS/trigger CC modificati. Worker/cron possono elaborare soltanto
notifiche (`notifications:true`, HMAC) mantenendo fermi turni e backlog contratti.
Gli errori tecnici dopo cinque tentativi producono esito/mail anche in collaudo.
UI mostra lo stato delle email, checkbox admin e reinvio esplicito quando abilitato.
Migrazione sorgente `20261028153619_verifica_email_collaudo_reload.sql`, applicata
production `20261028154059`; flag abilitato il28/10 alle16:45:15 Europe/Rome
dopo il deploy `838c0a6` / Netlify `6ae21810a3cc31721d8192c3` (16:43:59),
CI `40718797608` riuscita. SHA/UI verificati HTTP e dispatch notifiche-only202.
Coda vuota alla rilettura, nessuna email fittizia inviata e nessun nuovo collaudo
avviato. Modalita serale collaudo invariata; advisor sicurezza invariati.
Build e504/504test riusciti, harness SQL esteso riuscito. Nessuna nuova env/dipendenza.

### Conferma assistita del singolo collaudo (28/10/2026)

Operazione dati autorizzata dal proprietario, senza migration/schema/RLS nuovi.
Conferma solo con snapshot e prove documentali immutati, esito interamente positivo
ed esecuzione/revisione attuali; transazione aggiorna contratto/verifica e registra
`conferma_collaudo_assistita` in `vendita_log_modifiche`, responsabile Codex nelle
note/audit senza impersonare un profilo. `mirox.verifica_commit` evita la coda di
riesame dello stesso commit; gli altri trigger post-vendita restano abilitati.
Prima esecuzione verificata: solo campi conferma modificati, job fermo, zero
notifiche e configurazione collaudo invariata. Nessun dato cliente nei file pubblici.



### Anteprima manuale dopo errore e Haiku 5.5 (28/10/2026, pubblicato)

Richiesta esplicita del proprietario: dopo esito identita negativo/incerto aprire
la preview e chiedere «Confermi che il documento visualizzato nella preview e
quello del cliente in anagrafica?». Tutti i PDF selezionati sono mostrati come
originali locali in iframe blob, con apertura a dimensione intera. Si abilita
Si solo dopo il caricamento di tutte le anteprime. No/chiusura annullano; URL
revocati, testo escaped e risposte tardive scartate se cliente/file/PDA cambiano.
Si usa ricevuta HMAC e hash degli stessi PDF: nuova action JSON confirm_preview
senza AI, autore/ora/modalita preview_manuale e dichiarazione conservati con
esito_automatico originale. Su richiesta si puo superare anche un esito OCR
negativo: e attestazione umana, non successo automatico. Non serve ritrascrivere
CF o scrivere un motivo libero. Serve scadenza verificata valida alla firma;
restano anagrafica attuale, data firma, PDF validi, integrita e permesso Consumer
VAR extra UE. Cittadinanza richiesta se necessaria. Nessuna deroga ad auth,
limiti file, legame Business/PDA, controlli commerciali o verifica successiva.
Aggiungi/Invia riusano la ricevuta; nessuna nuova OCR identita dopo Si. Anche la
verifica successiva riusa il manuale solo con anagrafica e hash invariati e indica
esplicitamente che il controllo identita era manuale.

Migrazione claude-haiku-5-5 su ocr-pda e lettore condiviso verifica-documenti
(identita upload, Business, SIM, bollette, PDA e verifica serale). Rimossi sampling
non supportati; tool forzato con schema/pagina/citazione invariato. OCR iniziale
JSON, effort low e max2400token per margine adaptive thinking; lettore max5000,
cache invalidata da modello/READER_VERSION2026-10-28.4. SDK esistente verificato
sul payload HTTP simulato, nessuna nuova dipendenza/env/migration. Regole dati
PDA/MNP/Energia/CSV/Reload/Cloud invariate. Motore2026-10-28.3: CF esatto resta
prioritario, assenza CF non ripiega su nome/nascita; preview sostituisce il
precedente popup che imponeva trascrizione CF/motivo. API legacy confirm resta
compatibile. Pubblicato su richiesta: `2ebd2f5`, CI `40738017338` riuscita,
Netlify `6ae233ae628dbdd6472b432b` online18:41:45 Europe/Rome. Commit pubblico
e byte della UI verificati HTTP; API identita401 senza JWT.
Guide ufficiali consultate: https://platform.claude.com/docs/en/models/haiku-5-5/migration-guide
Build e531/531test, inclusi68Python Backup, preview DOM/annullamento/file cambiati,
riuso serale senza OCR e richieste modello via SDK simulato. Nessuna nuova
chiamata AI live, modifica dati CRM, email o cambio modalita serale.

### Identita Business: CF del rappresentante dalla PDA (28/10/2026)

Pubblicato `920f530`, CI `40728727037` riuscita, Netlify
`6ae22620679a1843b7adb624` online alle17:43:57 Europe/Rome. Build e519/519
test riusciti; commit e asset UI verificati HTTP, API401 senza JWT.

Il controllo anticipato legge dalla PDA Business il CF personale nella sezione
rappresentante legale/delegato, distinto da PIVA aziendale e pagatore SEPA.
Prima riscontra CF/PIVA aziendale con l’anagrafica CRM; poi confronta esattamente
CF del rappresentante con documento e scadenza alla firma. Con CF coincidente
il nome OCR e informativo anche Business. Nel rilascio precedente, senza CF sul documento si usavano nome/nascita;
la correzione sopra richiede ora conferma esplicita del CF.
Per categorie senza PDA resta Nome referente, senza confrontare persona e PIVA.
CF persona non leggibile nella PDA Mobile/Fisso/CB richiede copia completa.

Helper `_lib/pda-business-identity.js`: testo digitale con pagina/citazione,
fallback AI indipendente solo per dati mancanti; ambiguita o discordanza bloccano.
Mai inviare valori CRM attesi al modello. Ricevuta HMAC esistente conserva
`business_identity` con CF persona e prove PDA (codice, azienda, SHA256, lettura).
Il browser trasmette i percorsi staging, non decide il CF verificato. Tutte le
PDA del carrello devono riferirsi alla medesima persona, altrimenti pratiche separate.
Cambio PDA invalida cache/risposte tardive; create e finalize rileggono i byte
prima dell’invio. Digest PDA promosso nel campo sha256 esistente. Riuso serale
solo con identita e PDA del singolo contratto identiche; altrimenti nuova lettura.
Ricevute Business precedenti senza prove PDA richiedono nuovo controllo upload.
Nessuna migration, colonna anagrafica, dipendenza o env nuova. Modalita collaudo,
notifiche Reload/Cloud e controlli successivi restano invariati.
Verificati i due PDF Mobile/Fisso forniti con parser reale senza chiamate AI;
regressioni sintetiche su CF errato, fonti diverse e sostituzione dei file.

### Identita Consumer: CF e scadenza prioritari (28/10/2026)

Su richiesta successiva del proprietario, se il documento riporta un CF italiano
identico a quello dell’anagrafica Consumer/Turista, i riscontri principali sono
CF esatto e scadenza valida alla data firma. Nome OCR informativo: assenza o
trascrizione diversa non bloccano, non impongono conferma manuale e non avviano
il secondo giro AI. Nessuna correzione approssimata delle cifre/lettere del CF.
Un CF esplicito diverso blocca anche con nome uguale; scadenza non leggibile
richiede conferma manuale, scaduto alla firma blocca. Restano tipo riconosciuto,
numero documento, parti necessarie e coerenza fra PDF: non approvare tessere
sanitarie o allegati incompleti soltanto perche riportano un CF. Si verifica la
coerenza documentale, non l’autenticita/identificazione biometrica da scansione.
Il precedente fallback senza CF su nome/nascita e superato dalla correzione
sopra: assenza CF richiede conferma esplicita, mai blocco sul nome. Business usa il CF personale dalla PDA come descritto sotto;
la PIVA aziendale non identifica la persona. Nessuna nuova colonna anagrafica.
Motore successivo versione `2026-10-28.2` usa la medesima priorita; PDA/intestazione,
MNP/ICCID, Energia/CSV e notifiche invariati. Ricevuta salva `criterio_identita`
e `confronto.nome_informativo`; firme/hash/anagrafica e regole anti-risposte tardive
restano vincolati come prima. Diagnostica nomi conservata; ricontrollo nome resta
solo nei percorsi senza riscontro CF, con conferma manuale tracciata
se due letture discordano e gli altri identificativi coincidono.
Nessuna migration/env/dipendenza o modifica dei dati CRM. Pubblicato su
richiesta del proprietario insieme all’estensione Business. Fonte CIE: https://www.cartaidentita.interno.gov.it/cose-la-carta/caratteristiche-del-documento/

### Diagnostica nome e ricontrollo identita (28/10/2026)

Dopo un blocco reale, l’operatore conferma nome/CF identici a carta e PDA. Il
vecchio esito non conserva sul server la trascrizione dell’upload rifiutato:
non attribuire lettere specifiche all’AI senza la relativa risposta. Nessuna
correzione dell’anagrafica omonima con altro CF senza riscontro/autorizzazione.
Il risultato espone `confronto` con campo anagrafico usato, nome atteso e nomi
trascritti. UI escaped nel popup di blocco (Controlla/Aggiungi/Invia) e conferma
manuale; i nomi restano fuori da error.message/telemetria, nessun CF aggiunto al log.
Nei percorsi senza CF coincidente, se l’unico errore certo e il nome
e il primo giro dura meno di18secondi, il backend
richiede una seconda lettura indipendente dello stesso PDF, senza nome atteso o
prima risposta. Istruzione su campi stampati/MRZ, non firma/annotazioni; timeout
SDK20secondi e un solo tentativo formato nel ricontrollo, nessun retry illimitato.
Se seconda lettura coincide con anagrafica, stesso numero documento, nessuna
contraddizione CF/nascita/scadenza/tipo e nessun altro errore, il nome passa a
INCERTO: restano entrambe le trascrizioni e la seconda lettura nella ricevuta,
conferma manuale esplicita/motivo obbligatori. Mai approvazione automatica del
nome discordante. Fallimento, errore stabile o altri dati discordanti conservano
il blocco; CF/documento diverso/scadenza non aggirabili. Nessuna migration/env
nuova, nessun dato anagrafico atteso inviato al modello.
Correzione pubblicata insieme al Business; regressioni sintetiche
e nessuna nuova chiamata Anthropic sui PDF reali, ispezionati localmente.

### Identita nell’upload e permesso di soggiorno (28/10/2026, pubblicato)

La successiva correzione del lettore Mobile senza MNP (versione
`2026-10-28.1`) modifica soltanto estrazione/cache documentale: nessuna nuova
migration, schema, policy o modifica dei contratti esistenti. Prova locale con
trascrizione precedente e PDF originale, senza persistenza dei risultati.

Controllo anticipato del solo documento di riconoscimento, confronto con anagrafica:
Consumer CF esatto (CF assente: conferma esplicita nella correzione sopra); Business CF rappresentante
dalla PDA, oppure Nome referente per categorie senza PDA. Data firma esplicita, tipo e fronte/retro; esiti
coerente/da correggere/da confermare, conferma preview manuale tracciata dopo esito negativo/incerto, come sopra.
Cittadinanza esplicita o confermata, mai dedotta da residenza/nascita/nome:
permesso PDF obbligatorio solo Mobile Consumer + dispositivo VAR + extra UE.
Nuova API `verifica-identita-upload` con JWT e permesso Upload, ricevuta HMAC
legata ad autore/dati/hash PDF, verifica server su create/upload/finalize e audit.
Nuovi helper `js/identita-upload-core.js`, `js/identita-upload-ui.js`,
`netlify/functions/_lib/identita-upload.js` e `_lib/pda-business-identity.js`;
nessuna nuova dipendenza/env.
Migration sorgente `20261028122800_identita_upload_permesso_soggiorno.sql`,
applicata a production come `20261028131258`: JSONB audit in vendita_pratiche e SHA256 in vendita_documenti, nullable
per legacy, grant/RLS/CC invariati. Nuovo tipo allegato `permesso_soggiorno`.
Verifica serale conserva PDA/SIM/bollette/CSV e data firma effettiva; riusa identita
solo con anagrafica e byte coincidenti. Nessun cambio modalita/email o storico.
Guida e limiti: `docs/IDENTITA_UPLOAD_2026-10-28.md`. Pubblicato; collaudo
scansioni reali e UI al proprietario, senza browser da parte dell’assistente.

## Professional Cloud Mobile e Fisso Business (28/10/2026, migration applicata)

Professional Cloud e' separata dall'opzione MNP, solo Mobile e Fisso Business. Il wizard
mostra Si/No anche con lettura AI; presenza ricavata da Opzioni/servizi della SIM
contrattuale con Piano Telefonico per Mobile, dal riquadro Opzioni aggiuntive per
Fisso, ignorando prevalidazione e condizioni generali.
Testo PDF per coordinate + OCR: presenza testuale esplicita prevale; No richiede
lista completa/leggibile e accordo della lettura AI, altrimenti scelta manuale.
Nessuna assenza dedotta da PDF ibrido/troncato. In presenza di riquadro contrattuale,
anche numero SIM viene letto da quello, evitando conflitti con la prevalidazione.

Con Si il popup Gestione Professional Cloud richiede Mantieni attiva oppure
Richiedi disattivazione, senza default. Chiudere lascia la decisione da completare;
non si prosegue senza scelta. Presenza e gestione modificabili con conferma: fino
al consenso niente modifiche a valori/decisione/bozza; No a Si richiede anche la
nuova decisione, annullamento conserva la situazione precedente. Input select non
salva valori prematuri; doppi cambi e risposte tardive su PDA/offerta/cliente/cluster
o editor chiuso non si applicano. Nuova PDA azzera, draft/carrello conservano la
coppia. Al cambio cluster fuori Business la UI rimuove i dati Cloud; correzione
categoria fuori Mobile/Fisso nell'editor generale li azzera. Dati consultabili e
correggibili negli editor PDA Verifica/Storico; Storico mostra anche No esplicito.

`vendita_contratti.professional_cloud` boolean nullable e
`professional_cloud_gestione` text nullable (Mantieni attiva/Richiedi disattivazione).
CHECK: solo Mobile e Fisso Business; Si richiede decisione valida, No/NULL nessuna decisione.
Migration `20261028085821_professional_cloud_mobile_business.sql` applicata/riletta:
nessun default o backfill,0righe storiche valorizzate, vincolo validato. Nessun
cambio a tabelle/permessi/RPC CC o RLS esistenti. Validazione browser/server;
nuovo wizard obbliga Si/No Business, compatibilita client legacy senza campo e
storico sconosciuto mantenuta. Nessuna disattivazione sul portale, email/notifica,
modifica MNP/catalogo/punteggi o verifica automatica avviata da questo rilascio.
Collaudo PostgreSQL isolato con `scripts/verifica-professional-cloud-sql.js`.

Estensione Fisso28/10: migration `20261028091505_professional_cloud_fisso_business.sql`
applicata/riletta, nuovo CHECK vendita_professional_cloud_business_coerenza
validato per Mobile/Fisso Business prima di rimuovere il precedente vincolo.
Nessuna nuova colonna, riscrittura dati o modifica a CC/RLS/RPC/permessi.
Il parser riconosce Opzioni aggiuntive Fisso e si ferma ai riquadri successivi;
assenza incerta resta manuale, No richiede lo stesso accordo testo/AI. UI,
DTO create ed editor conservano Cloud sul Fisso e azzerano solo i dati specifici
Mobile. Consumer, Turista e Customer Base restano esclusi. Stessi popup, conferme
e salvataggio di presenza/gestione; nessuna disattivazione o notifica automatica.

Verifica automatica e promemoria email (28/10, pubblicati e migration applicata):
il worker passa `cluster_cliente` alla validazione PDA condivisa, evitando falsi
errori `dati_pda` su Mobile/Fisso Business. No e storico sconosciuto restano validi;
Si richiede una gestione valida. Le scelte non sono dedotte o modificate dall’AI.
Dopo esito automatico Controllato, Professional Cloud Si con Richiedi disattivazione
accoda una email a `mirko.piasenti@gmail.com`, oggetto «Mirox CRM: promemoria WhatsApp
Professional Cloud», con nome cliente, riferimento e link alla pratica. Il messaggio
ricorda il WhatsApp manuale; nessun invio WhatsApp o disattivazione sul portale.
Una notifica per contratto, con tipo `professional_cloud` e chiave dedicata;
No/Mantieni attiva/Consumer/altre categorie/collaudo non accodano il promemoria.
Prima di inviare vengono riletti stato controllato, esito definitivo e scelta:
se non più valida, notifica superata. Riutilizzati retry SMTP certi e riconciliazione
degli incerti; il pannello distingue «Promemoria Professional Cloud».
Migration `database/20261028093837_verifica_professional_cloud_notifiche.sql`
applicata in produzione come `20261028095719`: amplia il CHECK tipo dell’outbox e aggiorna soltanto la RPC
vendita `vendita_verifica_concludi`, INVOKER con grant/RLS invariati; nessun nuovo
trigger o modifica a tabelle/RPC/permessi CC, nessun backfill. Worker pubblicato
prima della migration; vincoli validati, grant service-only e INVOKER riletti.
Non attivare il sistema: in collaudo restano esclusi approvazioni e invii.

## Codici cliente WindTre anagrafici (27/10/2026, migration applicata)

Adeguamento13/11: `20261113090317_codici_cliente_windtre_punti.sql`, applicata
production `20261113090516`, amplia solo il CHECK `codice_cliente` del registro
`anagrafica_codici_cliente_windtre` per conservare i punti. Ammessi P2234324,
235345, 1.2343245, 123.131243; massimo80caratteri, primo alfanumerico o punto e almeno
una cifra, caratteri lettere/cifre/punto/trattino/slash. Punto in qualsiasi posizione,
anche iniziale/finale/ripetuto: `.123`, `123.`, `1..23`, `..P123..`; estensione
`20261113090800_codici_cliente_windtre_punto_iniziale.sql`, applicata production
`20261113090903`, successiva alla precedente migration.80righe preesistenti
identiche per impronta; PK/FK/RLS/grant e tabelle condivise anagrafica/CC invariati.
Collaudo PGlite0.5.13 esteso in `scripts/verifica-codici-cliente-sql.js`: vecchio
rifiuto riprodotto, migrazione conserva lo storico, insert/idempotenza dei quattro
formati, zeri iniziali e punti distinti, input invalidi, FK e privilegi verificati.
Validazione UI/OCR/backend pubblicata13/11 con `1d64940`, CI43402343513
Linux/Windows verde e Netlify6af6d97729db26e9ce8959ad online; HTTP core/punti/
5file e HTML/inline verificati, OCR401 senza JWT. Build e735/735test verdi.
Nessuna nuova migration o scrittura dati durante il push.

Codici cliente WindTre anagrafici (27/10): una anagrafica puo' avere piu' codici,
conservati tutti senza sostituzione. Da PDA Mobile/Fisso/Customer Base si legge
"Codice Cliente", distinto dal codice contratto; testo con prefissi e zeri
iniziali, nessuna conversione numerica. Nuovo campo anagrafico nel wizard;
manuale obbligatorio dopo il controllo duplicati e prima dello staging. AI lo
compila dalla PDA; se assente/illeggibile/discordante chiede input, senza
riutilizzare il codice di un'altra PDA. Ogni contratto del carrello conserva il
proprio valore, anche in bozza; OTP e anti-duplicati contratto restano invariati.
Altri reparti non acquisiscono nuovi codici. Nuovi valori si aggiungono anche su
cliente esistente; assenza non cancella quelli registrati. Consultabili nella
scheda Anagrafiche e nell'export XLSX (celle testuali). Nessun backfill storico o
sincronizzazione automatica del vecchio codice cliente del Controllo Fissi.

Registro `anagrafica_codici_cliente_windtre` (PK anagrafica_id/codice_cliente,
FK indicizzata dal prefisso PK, created_at): RLS ON, niente grant anon/authenticated,
service_role solo SELECT/INSERT; upsert ignoreDuplicates senza UPDATE/DELETE.
Migration `20261027220802_anagrafica_codici_cliente_windtre.sql` applicata e riletta:
registro vuoto al rilascio, nessuna modifica a schema/RPC/RLS anagrafica/CC o
colonne contratto. `_lib/windtre-customer-codes.js` riusato da garantisci-anagrafica
e crea-vendita-pratica-carrello; search-anagrafica e gestisci-anagrafiche espongono
la relazione in left join dal backend. Core PDA separa normalizzazione codici
cliente/contratto. Chiamanti legacy senza nuovo campo restano compatibili; nuovo
wizard richiede sempre il codice cliente della PDA. Test esclusivamente interni/
HTTP, nessun browser. Verifica PostgreSQL isolata: `scripts/verifica-codici-cliente-sql.js`.

## Identificazione PDA e dati Mobile (27/10/2026, migration applicata)

`20261027110402_vendita_codice_pda_mobile.sql` applicata in produzione27/10
(versione MCP20261027110402), riletti7campi/indice/trigger INVOKER con search_path
vuoto. Nessuna segnalazione advisor sulle nuove funzioni. Prova INSERT su bozza,
unicita, coerenza MNP e sync Fisso bidirezionale eseguita con ROLLBACK; zero righe
di collaudo conservate, tutti i codici storici restano NULL.
Aggiunge a `vendita_contratti` sette colonne nullable: `codice_contratto` text,
`costo_offerta_mensile` numeric(7,2), `portabilita` boolean e i text
`numero_telefono`, `numero_provvisorio`, `numero_mnp`, `operatore_provenienza`.
Codice canonico maiuscolo senza spazi (zeri preservati), indice UNIQUE parziale
`vendita_contratti_codice_pda_unique` su tutti i valori non NULL, nessun filtro per
categoria/negozio/mese/stato/pratica. CHECK formato/importo/numerazioni e coerenza
nuovo numero oppure MNP; le righe legacy con tutti i campi NULL restano valide.
Il backend richiede il codice sui nuovi PDA e dati completi solo per Mobile;
Customer Base/Fisso solo codice. Nessuna estrazione o riscrittura dello storico.

`20261123174819_vendita_codice_pda_separatori.sql` sostituisce il solo CHECK
`vendita_codice_pda_formato`, applicato e riletto in produzione il 23/11 come
`20261123175336`. Accetta da 1 a 80 caratteri fra lettere ASCII
maiuscole, cifre e `. _ / - + # @ & * % =`, con almeno una lettera o una cifra.
I codici precedenti e i NULL restano validi. L’indice UNIQUE continua a confrontare
il valore canonico completo, simboli inclusi. Rilettura su 2.924 contratti con
516 codici già presenti, tutti validi. Impronte contratti e Controllo Fissi, altri
vincoli, indice univoco, trigger, policy e conteggi degli advisor identici.

Due nuove funzioni/trigger INVOKER con search_path vuoto, nessun SECURITY DEFINER:
all'INSERT del controllo Fisso si copia il codice tracciato; le correzioni si
propagano nelle due direzioni senza ricorsione, sotto lo stesso vincolo UNIQUE.
Gli storici senza codice tracciato non vengono cambiati. Il client mantiene le
RLS esistenti: modifiche del codice tracciato tramite Function autenticata; un
client legacy senza UPDATE sul contratto riceve errore anziche' lasciare divergenze.
Nessuna modifica a tabelle/RPC/trigger/policy CC o schema anagrafica; il contatto
viene aggiornato dai normali upsert applicativi gia' esistenti. La normalizzazione applicativa accetta il prefisso 39 senza + soltanto su lunghezze internazionali, prima dei CHECK nazionali; nessun nuovo cambio schema per questo caso.

Collaudo offline con `scripts/verifica-vendita-pda-sql.js`, PostgreSQL in memoria
PGlite0.5.12 installato soltanto nello scratchpad esterno (nessuna dipendenza CRM):
`MIROX_PGLITE_MODULE=/percorso/assoluto/node_modules/@electric-sql/pglite node scripts/verifica-vendita-pda-sql.js`.
Verificati compatibilita storico, CHECK, UNIQUE, due tentativi concorrenti,
sincronizzazione bidirezionale e comportamento RLS con client legacy.
CLI migration new tentata ma indisponibile per il profilo locale senza formato;
nome UTC generato localmente, nessuna modifica delle credenziali/config CLI.
Migration e codice applicativo pubblicati; nove PDF reali con OCR convalidato.
Pulizia13copie temporanee di collaudo riconciliate per hash/dimensione;149temp
preesistenti conservati, zero contratti test e zero codici storici popolati.
Prima del primo utilizzo ricaricare i client.

UI upload27/10: costo solo nel popup, dati Mobile automatici/nascosti con AI e
visibili nel manuale. Gli stessi sette campi continuano a essere validati e
scritti. pda_lettura e' metadato client delle bozze/carrello, escluso dal payload
server: nessuna nuova colonna/migration o modifica di dati storici.

Recupero numerazioni27/10: il backend legge anche il testo PDF per coordinate
(unpdf1.9.1) prima di normalizzare SIM/MNP/gestore. Stessi campi e vincoli; nessuna
migration, riscrittura o modifica allo storico/CC/anagrafica.

Codice nascosto nel wizard/carrello AI: stessa validazione, payload, colonna e
UNIQUE; nessuna modifica DB o storico. Manuale e consultazione restano visibili.

Opzioni Mobile27/10: preselezione dal catalogo esistente, senza scritture di
catalogo/collegamenti/punteggi. Codice rivenditore dei nuovi create fissato lato
server a9001415852 (anche con input precedente Cerea); CHECK DB e storico invariati.
Nessuna nuova colonna o migration; pda_opzione_manuale resta solo nel client.

Conferma override opzione27/10: popup solo client prima di cambiare la scelta
automatica; backend, catalogo, punteggi e schema invariati.

Dispositivo automatico27/10: stessi campi dispositivo DB, con nuova conferma UI
prima dell'override. pda_dispositivo_auto/manuale restano nel draft/carrello client,
esclusi dall'invio server. Nessuna modifica schema, storico o catalogo.

Tipo attivazione Fisso automatico27/10: dalla casella selezionata nella sezione
"Linea telefonica su cui attivare il servizio", nuova linea -> Nuova Attivazione,
numero attivo -> Portabilita. OCR visuale e testo PDF per coordinate leggono il
segno effettivo (compresa codifica WindTre); entrambe/nessuna casella selezionata,
sezione assente o illeggibile non producono una scelta. Nessuna deduzione da
telefono, codice migrazione o offerta. Campo visibile/modificabile: prima di
cambiare la preselezione compare MiroxUI; annulla conserva l'originale, conferma
applica l'override manuale. Doppi cambi e risposte tardive protetti. Auto/override
conservati in draft/carrello con pda_tipo_attivazione_auto e
pda_tipo_attivazione_manuale, esclusi dal payload DB; nuova PDA azzera lo stato,
bozze legacy conservano la scelta. Si usa la colonna tipo_attivazione esistente,
nessuna migration o riscrittura storica. Solo test interni/HTTP, senza browser.

## Backup e recupero (05/10/2026)

Controllo storico 23/10: ultima copia 17:18:54 Europe/Rome verificata integralmente
(7.298 file/11 bucket, dump leggibile/1.658 voci TOC), nessun nuovo restore SQL.
418/441 copie automatiche riuscite, 23 fallite, massimo intervallo circa 8 ore;
full/checkpoint giornalieri 20-23/10 mancanti, da correggere separatamente.
176 manifest conservati validi; scadenze sintetiche osservate 13/23 ottobre.
Rapporto: [`verifica storico`](../docs/BACKUP_VERIFICA_STORICO_2026-10-23.md).

Runner read-only Aruba in `scripts/backup/`, VPS IT1/Storage R1-IT, cifratura client
AES-GCM/versioni/Compliance. Prima copia completa: 10 bucket/6.579 oggetti; tutti
i 6.584 file riscaricati e verificati da Aruba. Restore DB isolato dalla copia
Aruba: 100 tabelle/51.252 righe con tutti i valori identici, 20,4 secondi,
container senza rete/cron off; API/ACL Supabase gestite non collaudate.
68 test Python sul VPS e 128 npm passati; timer orario enabled/active dopo
collaudo off-site, restore e avvisi errore/assenza. Email errore e custodia chiave confermate. Un PDF assente
nella sorgente recuperato da duplicato con checksum/dimensione verificati, senza
scritture in produzione. Export Netlify autorizzato: 20/28 valori Production
nel secret privato e nel recovery.json cifrato Aruba, readback/confronto verificati;
8 Secret write-only mancanti, utente senza copie. Configurazioni esterne ancora
parziali, nessuna rotazione; inventario statico da aggiornare dopo modifiche.
CA ufficiale Supabase tramite `database.sslrootcert` assoluto e `verify-full`.
Backup nativi fisici 27/09-04/10 presenti; PITR non attivo, nessun restore production.
Audit quotidiano 06:47 UTC e restore DB trimestrale abilitati sul VPS; ultima prova
100 tabelle/51.313 righe identiche in 18,5 s. Docker avviato solo durante la prova
e fermato dopo; controllo scadenza su versione sintetica ancora in osservazione.
Nuovo progetto per restore CRM completo rinviato espressamente dall'utente fino
alla rimozione del Call Center test. Auth SMTP/sessioni/13 template, 7 pagine avanzate e zona DNS
autorevole BIND conservati privatamente; 8 chiavi Netlify ancora mancanti.
Copia indipendente checkpoint 11:46 sul Mac: 6.585 file/1,16 GB, SHA256/AES-GCM
verificati senza rete e senza credenziali S3; strumenti in `.backup-private/offline/`.
Custodia fisica su supporto scollegato ancora da confermare dal proprietario.
Il precedente template AWS
non e' la destinazione scelta. Nessuna migration o modifica schema/RLS richiesta. Dump DB e inventario
Storage condividono uno snapshot; i byte degli allegati sono copiati separatamente.
I file SQL storici non costituiscono un backup dei dati. Il dump custom completo
include oggetti gestiti Supabase e non va applicato integralmente su un nuovo
progetto gestito: serve un restore selettivo collaudato, inclusi Auth, policy Storage
e configurazioni esterne. Restore solo su ambiente isolato; il DB production e'
condiviso col CC storico. Copertura e punti ancora da completare in
[`docs/BACKUP_RIPRISTINO.md`](../docs/BACKUP_RIPRISTINO.md).

## ⚠️ Stato del DB

Fino alla `069_baseline_allineamento.sql` (2026-08-22) i file riflettono lo stato di produzione: la 069 recupera il drift accumulato dalle modifiche fatte a caldo prima del tracciamento. Le categorie di drift recuperate erano:
- Tabelle create direttamente dalla dashboard
- Colonne e indici aggiunti via SQL Editor senza salvare il file qui
- RLS, RPC, trigger e viste applicati a caldo

La correzione Guardian del 2026-08-21 non modifica lo schema: i callback Telegram mantengono la richiesta selezionata in `kona_ai_telegram_sessioni.incidente_attivo_id`, mentre l'archiviazione azzera il riferimento usando le tabelle esistenti.

**Per lo stato attuale, NON fare affidamento su questi file.** Interrogare direttamente Supabase con query di introspezione su `information_schema` e `pg_*` (vedi anche `../CLAUDE.md`).

## Configurazioni mensili gare (06/10/2026)

`configura_gare_2026_10.sql` configura solo i 9 obiettivi ottobre dei tre operatori
canonici Francesca/Matteo/Mirko. Non cambia schema, profili, metriche globali,
RLS, RPC, contratti o altri mesi. Default `applica=false`: preflight senza
scritture; rilettura live e controllo vecchi valori oppure valori nuovi identici.
Applicazione `applica=true` solo dopo il deploy del frontend compatibile; blocco
transazionale in caso di drift, nessun aggiornamento se gia' identico.

`compenso_regola.gara` contiene gli override mensili: descrizione, tipo conteggio,
colonna punti, punto vendita e ID canonici della squadra. `obiettivi_combinati`
contiene importo e condizioni indipendenti nome/soglia/regola, tutte obbligatorie.
TIED35/100 EUR; CB35 telefoni Consumer VAR/Finanziamento +15 cambi piano TIED
Consumer/MOBILE Business (equivalenza confermata)/100 EUR; Assicurazioni10 punti
`punteggio_gara_totale` Legnago della squadra/50 EUR per ciascun destinatario.
Le tre righe Assicurazioni restano per operatore, con la stessa allowlist squadra;
non serve spostare gli obiettivi su operatore NULL. Nessuna migration schema.
Stato: applicata in production il 06/10/2026 dopo il deploy `ab44097`
(Netlify `6ac4e89af38fe1000833072a`). Tutti i 9 obiettivi riletti e confrontati
con la configurazione prevista; hash di tutte le altre righe obiettivi e delle
metriche globali identici alla copia precedente. Preflight successivo riuscito.
Copia precedente privata in `.backup-private/gare-2026-10/prima.json`.
Alla verifica iniziale del06/10: 2 Assicurazioni = 1 punto complessivo squadra.
Rilettura read-only28/10: 7 polizze di Matteo, 5 punti squadra, zero punti
personali Francesca/Mirko; bonus ancora zero fino a 10 punti. Correzione solo
applicativa28/10: Dashboard/PNG mostrano punti personali e squadra distinti;
`tipo_compenso=squadra` valuta il compenso sul totale anche con conteggio personale
(PARTITA IVA:26 Matteo/0 Francesca/11 Mirko, totale37 ->150 EUR ciascuno).
Nessuna migration, scrittura DB o variazione delle regole mensili/scaglioni.

## Conteggio Netto Luce & Gas (26/10/2026)

Solo calcolo applicativo, nessuna migration/scrittura DB. Il netto Standard
richiede stato controllo valorizzato: esclusi vuoti, trattini, Annullato e
Rifiutato (trim/case-insensitive), ammessi gli altri stati anche manuali.
Periodo e perimetro della riga Standard, un pezzo per contratto.
Data/ora accanto: massimo globale del campo esistente `ultimo_csv_upload_at`
(migration020), cioe' ultimo CSV che ha aggiornato almeno una riga. Non usare
`updated_at` o il solo mese corrente; timestamp mostrato in Europe/Rome,
assenza esplicita. Errori query bloccanti. Catalogo/obiettivi invariati.

Riepilogo info: soltanto esiti e conteggi aggregati, nessun dettaglio cliente
o contratto. Il caricamento mensile non richiede join anagrafica/PC/POD; usa
le date contratto gia' lette, senza modifiche schema/RLS/dati. Stati assenti classificati per
Data Inserimento del Controllo L&G (data_contratto, fallback created_at):
dopo ultimo_csv_upload_at globale = Da verificare, prima/uguale = Contratto
non trovato; senza date affidabili = Da verificare. Etichette calcolate,
mai salvate come stati effettivi.

## Luce & Gas P.IVA: esclusione annullati (22/10/2026)

Solo regola applicativa nel motore condiviso: LUCE & GAS P.IVA ed EXTRA GARA
P.IVA escludono `Rifiutato` e `Annullato`, sia pezzi sia punti. Gli altri stati
e l’assenza del controllo restano ammessi. Standard Energia invariato.
Nessuna migration o modifica DB, al catalogo o agli obiettivi.

## Conteggio FISSI Standard (08/10/2026)

Regola applicata dal motore condiviso, senza SQL/migration o modifiche ai dati.
Metrica FISSI Standard: Legnago e Cerea, Consumer/Business, senza KO.
Correzione31/10: include reinserimenti Fisso finalizzati, vedi migration sopra. Non-FTTC: mese `data_contratto`, stati `Da completare`,
`In Attivazione`, `Attivo`; FTTC: solo Attivo e mese `data_attivazione`.
I contratti ancora da verificare, senza riga post-vendita, contano come
pendenti nel mese di firma: il trigger crea la riga solo dopo la verifica.
Tecnologia vuota segue i non-FTTC. Errori di lettura dei controlli bloccanti,
mai assimilati a record assente. Nessuna riga DB creata per il conteggio.
Punteggio somma `punteggio_gara_totale`, obiettivi esistenti conservati.
Altre metriche Avanzamento e Day by Day restano Legnago; alias e operatori
attivi gestiti allo stesso modo da pagina e Target.

### Fissi nell’Extra Gara P.IVA (30/11/2026)

Il core condivide tra FISSI Standard e Extra Gara P.IVA il filtro dei non FTTC
nel mese di firma e la selezione degli FTTC Attivi nel mese di
`post_vendita_controllo_fissi.data_attivazione`. La famiglia del controllo è
letta con fallback a `vendita_contratti.tecnologia_fisso` prima della verifica.
Nel perimetro Extra Business di Legnago si somma
`vendita_contratti.punteggio_extra_gara_totale`, utilizzato anche per la soglia
personale. I reinserimenti Fisso entrano dopo la finalizzazione.

`20261130081451_monitor_fisso_extra_piva.sql` aggiorna la sola funzione privata
di lettura TV. La famiglia FTTC viene emessa nel blocco consentito `post.fisso`
anche prima della creazione del controllo, con stato nullo. I clienti v2
continuano a usare la stessa proiezione. La migrazione conserva ACL, sorgenti
e dati e va applicata prima del rilascio del core aggiornato.

## Riga Avanzamento CAMBI PIANO (06/10/2026)

`configura_avanzamento_cambi_piano.sql` inserisce solo una metrica Standard,
`CAMBI PIANO`, ordine35 tra TELEFONI CB30/FISSI40. Default preflight, applicazione
esplicita `applica=true`; lock breve di catalogo e verifica idempotente, nessun
DDL/RLS/RPC/trigger nuovo o modifica delle metriche/obiettivi esistenti.
Match: Customer Base TIED Consumer o MOBILE Business (equivalenza autorizzata).
`punteggio_campo=NULL` usa il conteggio pezzi:1punto anche per i Business con
snapshot0. Per CAMBI PIANO il motore Avanzamento esclude Cerea/reinserimenti e risolve gli alias.
Obiettivo non inserito: si configura mensilmente dall'Admin senza usare la soglia
individuale15 come obiettivo collettivo. La nuova riga vale nel catalogo per tutti
i mesi ed e' letta automaticamente da Dashboard/PNG/Target senza deploy frontend.
Applicata e riletta production:id23, ordine35. Hash delle altre metriche e di
tutti gli obiettivi identici prima-dopo, preflight successivo riuscito.

## Cambi piano Business nel Day by Day (27/11/2026)

`configura_cambi_piano_business_day_by_day.sql` aggiorna la regola della riga
attiva 13 `CAMBIO PIANO EASY PAY` in `dashboard_righe_giornaliera`. Il ramo
preesistente per Customer Base TIED, con esclusione UNTIED, resta nella
disgiunzione accanto al ramo Customer Base Business per `Cambio Piano - MOBILE`.
Il conteggio vale un pezzo per contratto di Legnago, senza reinserimenti,
anche nei giorni passati. Pagina, monitor e Target leggono la riga condivisa.

Lo script verifica la regola per impostazione predefinita. Con `applica=true`
blocca la singola riga, aggiorna solo `regola` e consente un retry idempotente.
Applicazione e rilettura completate in produzione il 27/11. Le impronte delle
altre righe giornaliere, di tutte le metriche e degli obiettivi coincidono.
Verifica reale ottobre:Matteo2,Francesca0,Mirko0, punteggio totale2.

## Data di attivazione Allarmi e mese P.IVA (27/11/2026)

`20261127144802_allarmi_data_attivazione.sql` aggiunge a
`post_vendita_controllo_allarmi` una data civile `data_attivazione` e un CHECK
che richiede una data finita con stato OK. Il CHECK si applica alle nuove
scritture e resta inizialmente `NOT VALID` per gli OK già registrati. La
migrazione aggiorna anche il lettore privato del monitor per includere gli
Allarmi Business di Legnago attivati nel mese. RLS e privilegi restano quelli
esistenti. Il monitor riusa il campo v2 `fttc` per trasportare gli Allarmi
idonei insieme alle attivazioni Fisso, distinti per categoria nel motore.

Dopo il deploy del form con data, `20261127145010_allarmi_riapri_ok_senza_data.sql`
riporta i soli OK senza data a `In Attivazione` (In Attesa nell’interfaccia)
e valida il CHECK. Il retry conserva gli OK con data già compilata. Salvare
prima una copia privata degli esiti precedenti. Le pratiche e i contratti
rimangono associati e i punti extra memorizzati sul contratto vengono attribuiti
al mese di attivazione nelle righe P.IVA.

## Elenco file

| File | Cosa introduce |
|---|---|
| `20261110102143_vendita_stati_verifica_manuale.sql` | Stato operativo rosso/verde per le verifiche manuali, RLS, RPC service-only e pulizia all’uscita dallo stato tecnico `da_controllare` (In attesa) |
| `20261118142349_verifica_energia_csv.sql` | Due stati operativi Energia, backfill pendenti, indice privato CSV, riscontro con guardie e import esiti L&G |
| `20261118152048_energia_csv_sostituzione_fonte.sql` | Associa le righe alla fonte CSV e circoscrive la sostituzione all’ID di quella fonte |
| `20261118170605_energia_priorita_riscontri.sql` | Dà precedenza alle prime letture Energia e fa rispettare il lease attivo anche dal controllo di disponibilità |
| `20261118190202_energia_conferma_punto_gestore.sql` | Salva separatamente gestore e proposta, aggiunge DA VERIFICARE e introduce la coda service-only per il nuovo lettore |
| `20261118200410_energia_ocr_ia_esiti_manuali.sql` | Estende gli esiti manuali per Energia, con nota obbligatoria e conferma vincolata al riscontro |
| `20261118213626_energia_modifiche_manuali.sql` | Collega le correzioni manuali Energia al nuovo riscontro, conservando la proposta digitata |
| `20261111131639_vendita_note_stato_verifica.sql` | Motivazione obbligatoria per i nuovi esiti Da verificare, versione ottimistica e RPC a sette argomenti. Applicata in produzione come `20261111133257` |
| `001_create_vendita_upload_contratti.sql` | Tabelle base upload contratti vendita |
| `002_cataloghi_opzioni_reload_e_associazioni_offerta.sql` | Opzioni, reload e link N:M con offerte |
| `003_offerte_abilita_dispositivo.sql` | Flag `abilita_dispositivo` su `vendita_offerte` |
| `004_offerte_abilita_switch_sim.sql` | Flag `abilita_switch_sim` su `vendita_offerte` |
| `005_moduli_vendita_post_vendita.sql` | Tabelle moduli operativi (`vendita_apri_chiudi`, `vendita_switch_sim`, `vendita_ordini_smartphone`, `post_vendita_dispositivi_comodato`, `post_vendita_gestione_rimborsi`) |
| `006_ticket.sql` | Sistema ticket |
| `007_anagrafica_unificata.sql` | Unificazione anagrafica + RPC `cerca_o_crea_anagrafica` |
| `008_ordini_smartphone_stati.sql` | CHECK constraint stati ordine smartphone |
| `009_bucket_moduli_template.sql` | Bucket `moduli-template` + policy |
| `010_switch_sim_mail_rientro.sql` | Colonna `mail_rientro_inviata_at` per cron giornaliero |
| `011_email_centro.sql` | `email_template` + `email_log` |
| `012_contratti_extra_fields.sql` | `pod_pdr`, `numero_contratto_energia`, `prezzo_fisso`, `reload_exchange` su `vendita_contratti` |
| `013_storico_cliente_vendita_contratti.sql` | Vista `storico_cliente` |
| `014_dashboard_pezzi_giornaliera.sql` | Viste `view_vendita_dashboard_giornaliera` e `_mensile` |
| `015_anagrafica_email_e_pda_doc_rules.sql` | Aggiunge `anagrafica.email`, aggiorna RPC `cerca_o_crea_anagrafica` con `p_email`, disattiva regole `contratto` per Energia/Allarmi/Assicurazioni (refactor wizard PDA-first) |
| `016_vendita_contratti_tipo_firma.sql` | Aggiunge `vendita_contratti.tipo_firma` ('elettronica'/'cartacea'/NULL) per il nuovo step Firma del wizard |
| `017_vendita_contratti_convergenza.sql` | Aggiunge `vendita_contratti.convergenza` (text + CHECK su 7 valori) per i contratti Fisso |
| `048_convergenza_seconda_casa.sql` | Estende il CHECK convergenza aggiungendo il valore 'Seconda Casa' (8 valori totali) |
| `049_bonus_assicurazione_annuale.sql` | INSERT chiave `bonus_assicurazione_annuale` in `impostazioni` (default 0.5) — bonus applicato al `punteggio_gara_opzione` dei contratti Assicurazioni Annuali dal backend |
| `018_post_vendita_controllo_fissi.sql` | Crea `post_vendita_controllo_fissi` (follow-up contratti Fisso) + RLS + trigger `touch_updated_at` + trigger `trg_vendita_contratti_to_controllo_fissi` (popolamento automatico al cambio `stato_controllo` su contratti Fisso) + backfill di quelli gia' `controllato`. Il ripristino applicativo admin compare accanto allo stato nel popup e consente di correggere stati `Attivo` o `KO` riportandoli a `In Attivazione`, con conferma, audit aggiornato e rimozione del motivo KO |
| `019_post_vendita_controllo_lg.sql` | Aggiunge `vendita_contratti.ex_fornitore` per Energia. Crea `post_vendita_controllo_lg` (follow-up contratti Energia) + RLS + trigger `touch_updated_at` + trigger `trg_vendita_contratti_to_controllo_lg` (popolamento automatico al cambio `stato_controllo` su contratti Energia) + backfill |
| `020_lg_csv_import_fields.sql` | Aggiunge a `post_vendita_controllo_lg` le colonne popolate dall'upload CSV WindTre: `causale_stato_pratica`, `messaggio_esito_sap`, `causa_annullamento` (solo per stato='Rifiutato'), `ultimo_csv_upload_at`, `ultimo_csv_upload_da` (audit). Niente CHECK constraint sullo stato (flessibilita' verso nuovi stati del portale). |
| `021_vendita_contratti_assicurazione_fields.sql` | Aggiunge `vendita_contratti.modalita_pagamento_assicurazione` (CHECK: RID/Carta di Credito/Carta di Debito) e `ricorrenza_assicurazione` (CHECK: Mensile/Annuale). Obbligatori solo per la categoria Assicurazioni nel wizard. |
| `022_post_vendita_controllo_assicurazioni.sql` | Crea `post_vendita_controllo_assicurazioni` (follow-up contratti Assicurazioni) + RLS + trigger `touch_updated_at` + trigger `trg_vendita_contratti_to_controllo_assicurazioni` (popolamento automatico al cambio `stato_controllo` su contratti Assicurazioni) + backfill. Tabella minimal (nessuno stato). |
| `023_post_vendita_controllo_allarmi.sql` | Crea `post_vendita_controllo_allarmi` (follow-up contratti Allarmi) + RLS + trigger `touch_updated_at` + trigger `trg_vendita_contratti_to_controllo_allarmi` (popolamento automatico al cambio `stato_controllo` su contratti Allarmi) + backfill. Tabella minimal. |
| `024_storico_cliente_extend_call_center.sql` | Estende la vista `storico_cliente` con 4 UNION nuove (`chiamata_cc`, `chiamata_cc_outbound`, `appuntamento_cc`, `blacklist`). Il modulo `storico_cliente.html` mostra ora anche chiamate, appuntamenti e blacklist del CC. Vedi "Viste" in `../CLAUDE.md`. |
| `025_chiamate_appuntamenti_anagrafica_autolink.sql` | Trigger `BEFORE INSERT` su `chiamate` e `appuntamenti` per auto-popolare `anagrafica_id` via lookup CF/PIVA. Backfill di 872 chiamate + 9 appuntamenti orfani (ora 100% chiamate / 99.2% appuntamenti collegati). Il CC prod continua a INSERT con `anagrafica_id=NULL`, il trigger lo riempie. |
| `026_vendita_deriva_origine_rpc.sql` | RPC `vendita_deriva_origine(p_anagrafica_id uuid) RETURNS jsonb`. Versione iniziale, priorità: appuntamento confermato oggi → chiamata `passa_in_negozio` ultimi 10gg → default `spontaneo`. Usata dal wizard upload-contratti per pre-compilare `origine_pratica`. |
| `027_vendita_deriva_origine_rilassata_e_autochiusura_cc.sql` | Rilassa `vendita_deriva_origine`: livello 1 copre anche appuntamenti futuri fino a 30 gg, livello 2 include chiamate con `passaggio_stato='in_attesa'`. Aggiunge trigger `trg_vendita_pratica_auto_chiudi_cc` (poi rimosso in 028) e RPC `vendita_chiudi_eventi_cc_per_pratica`. |
| `028_fix_autochiusura_post_commit_e_indici.sql` | DROP del trigger `trg_vendita_pratica_auto_chiudi_cc` (scattava troppo presto, lasciava eventi orfani su rollback). La logica passa nel backend `crea-vendita-pratica-carrello.js` come ultimo step. Introduce indici performance su `appuntamenti`, `chiamate` per la RPC di derivazione. |
| `029_storage_buckets_private_signed_urls.sql` | Rende **privati** 7 bucket dati cliente (`contratti-vendita`, `segnalazioni-files`, `apri-chiudi-files`, `switch-sim-files`, `comodato-files`, `rimborsi-files`, `protecta-files`). Lettura solo via signed URL con `MiroxStorage.signedUrl`. Le colonne `cartella_url` / `preventivo_pdf_url` ora contengono il path nel bucket, non URL pubblici. Vedi "Storage buckets" in `../CLAUDE.md`. |
| `030_rls_segnalazioni_authenticated.sql` | Chiude la tabella `segnalazioni` a `authenticated` (prima anon). Rilassata temporaneamente dalla 032 per il konahub legacy, poi ripristinata dalla 036 (2026-07-02) contestualmente al refactor della pagina segnalazioni. |
| `031_rls_cc_shared_close_anon.sql` | Chiude a `authenticated` le tabelle condivise col CC (`appuntamenti`, `slot_bloccati`, `blocchi`, `orari_standard`, `impostazioni`). Il form pubblico `prenota.html` passa ora per la Netlify function `public-prenota.js` con service_role + rate-limiting. |
| `032_storage_segnalazioni_anon_konahub.sql` | (Storico) Riapre `anon` SELECT + INSERT + UPDATE sulla tabella `segnalazioni` e SELECT + INSERT sul bucket `segnalazioni-files` per il konahub legacy e per la vecchia versione anon di `moduli/segnalazioni.html`. **Revocata dalla 036 il 2026-07-02** (konahub dismesso + pagina modernizzata a auth Mirox). File lasciato in cartella per traccia storica. |
| `033_reinserimenti_contratti.sql` | Anti-doppio-conteggio dashboard mensile. Aggiunge `vendita_contratti.stato_inserimento` (`'inserimento'`/`'reinserimento'`, default `'inserimento'`) + FK auto-referenziale `reinserimento_di_contratto_id` con CHECK di coerenza. Aggiunge `stato` a `post_vendita_controllo_assicurazioni` (NULL/`OK`/`KO`) e `post_vendita_controllo_allarmi` (NOT NULL `In Attivazione`/`OK`/`KO`, default `In Attivazione`) + colonne audit (`stato_cambiato_at`, `stato_cambiato_da`). 2 indici: lookup `(anagrafica_id, categoria_id, data_contratto DESC)` e drill-down inverso su `reinserimento_di_contratto_id`. La regola applicativa attuale ammette come padre solo un contratto dello **stesso mese solare Europe/Rome** e con stato post-vendita idoneo; è validata sia dal wizard sia dal backend. |
| `034_consensi_privacy_otp_cartaceo.sql` | Sistema consensi privacy GDPR. Crea tabella `vendita_consensi_privacy` (modalita' `otp_sms`/`cartaceo`, stato `pending`/`confermato`/`scaduto`/`fallito`/`revocato`, OTP hash+salt, scadenza 48 mesi, snapshot anagrafica jsonb, audit IP/UA) con CHECK + indici dedupe e cleanup + trigger `touch_updated_at` + RLS authenticated SELECT. Crea bucket privato `consensi-privacy` (PDF only, 20 MB) con policy SELECT authenticated. Vedi sezione "Sistema consensi privacy GDPR" in `../CLAUDE.md`. |
| `035_reload_forever_smartphone_reload.sql` | Aggiunge a `vendita_contratti` due bool `reload_exchange` + `reload_forever` (Mobile/Customer Base) e `smartphone_reload` + `smartphone_reload_modalita` (dispositivo associato). CHECK di coerenza `modalita NOT NULL ⇔ smartphone_reload IS TRUE`. Il catalogo `vendita_reload` è dismesso ma tabella/FK conservate per dati storici. Vedi "Note operative consapevoli" in `../CLAUDE.md`. |
| `036_segnalazioni_revoke_konahub_anon.sql` | Revoca le 5 policy `anon` introdotte dalla 032 (SELECT/INSERT/UPDATE su `segnalazioni` + SELECT/INSERT su bucket `segnalazioni-files`). Contestuale al refactor di `moduli/segnalazioni.html` che ora usa `js/config.js` + `Auth.richiediAuth`: tutte le chiamate viaggiano come `authenticated`. Il modulo funziona SOLO da Mirox loggato. Vedi sezione "Storage buckets" in `../CLAUDE.md`. |
| `038_gare_individuali_avanzamento_mensile.sql` | Modulo Gare & Avanzamento (Dashboard Pezzi, dal 2026-07-09). Aggiunge `profili.in_gara` (bool, default false). Crea `gara_metriche` (catalogo righe per le 4 tabelle: `gara_individuale` / `avanzamento_standard` / `avanzamento_piva` / `avanzamento_extra_piva`, con `regola` JSONB matching contratti + `punti_per_pezzo` per l'avanzamento mensile) e `gara_obiettivi_mensili` (`anno`, `mese`, `metrica_id`, `operatore_id` NULLABLE = obiettivo di categoria, `obiettivo` int, `compenso_regola` jsonb DSL scaglioni+bonus). Trigger `updated_at` su entrambe. UNIQUE index parziale per unicita' `(anno, mese, metrica, operatore)` con NULL coalesced. RLS SELECT authenticated + seed 21 metriche base coerenti col Google Sheet legacy. |
| `039_gare_rls_admin_write.sql` | Policy scrittura admin per `gara_metriche` e `gara_obiettivi_mensili` (INSERT/UPDATE/DELETE gated da subquery `profili.ruolo='admin'`). Grant su sequenze `_id_seq` per l'INSERT lato admin. |
| `041_gare_metriche_squadra_e_protecta.sql` | Aggiunge `gara_metriche.tipo_conteggio` text NOT NULL DEFAULT 'individuale' CHECK IN ('individuale','squadra'). Le metriche `squadra` calcolano l'ATTUALE sommando tutti gli operatori del mese e l'obiettivo/compenso e' salvato con `operatore_id=NULL` (comune, uguale per ogni operatore in gara). Refactor seed: `PROTECTA` diventa 2 righe (`PROTECTA - Finanziato` con `modalita_pagamento=Finanziamento` su Allarmi + `PROTECTA - Anticipo` con `modalita_pagamento=Anticipo` su Allarmi) cosi' i compensi differenziati (es. €50/pz vs €30/pz) si configurano come metriche indipendenti senza inventare DSL condizionali. `PARTITA IVA` passa a `tipo_conteggio='squadra'`. |
| `040_profili_alias.sql` | Aggiunge `profili.alias_di uuid` (self-FK) per unificare due account della stessa persona in un unico operatore ai fini dei report. Trigger generico `trg_alias_operatore` agganciato a 9 tabelle (`vendita_contratti`, `vendita_pratiche`, `vendita_apri_chiudi`, `vendita_switch_sim`, `vendita_ordini_smartphone`, `vendita_simulatore_protecta`, `vendita_consensi_privacy`, `post_vendita_gestione_rimborsi`, `ticket`) che redireziona `operatore_id` al canonico su ogni INSERT/UPDATE. Funzione `risolvi_operatore_canonico(uuid)` (max 3 hop). RPC `applica_alias_backfill(uuid)` riassegna tutti i record storici di un alias al canonico e ritorna un jsonb con il conteggio per tabella (chiamata dall'UI in `admin-utenti.html`). |
| `053_hardening_scritture_e_bonifica_storico.sql` | Revoca EXECUTE anon dalle RPC SECURITY DEFINER sensibili senza modificarne i body; aggiunge `applica_alias_backfill_v2(uuid)` SECURITY DEFINER con controllo admin; completa `vendita_pratiche.operatore_id` e `vendita_documenti.uploaded_by` storici; corregge a Cerea i 35 contratti del profilo Cerea; elimina 16 record documento duplicati e aggiunge UNIQUE `(storage_bucket, storage_path)`. È applicabile prima del deploy senza interrompere il frontend corrente. |
| `054_post_deploy_chiudi_scritture_browser.sql` | Migration post-deploy: disabilita l'invocazione client di `applica_alias_backfill` v1 e rimuove le policy di scrittura browser su `vendita_contratti`, `vendita_documenti` e sui sette bucket dati ora serviti dalle Netlify Functions. Applicare solo dopo il deploy di `upload-documento-modulo`, `gestisci-vendita-contratto` e dei relativi refactor frontend. |
| `055_privacy_24_mesi_prenotazioni_atomiche.sql` | Porta a 24 mesi la scadenza massima dei consensi/dichiarazioni privacy già confermati (la migration storica 034 nasceva con 48 mesi), chiarisce i commenti DB su presa visione e consenso marketing, crea il rate limit pubblico persistente `mirox_public_rate_limits` + RPC service-role `mirox_public_rate_limit_v1` e la RPC service-role `public_prenota_appuntamento_v1`. Quest'ultima serializza le richieste concorrenti con advisory lock e ricontrolla lo slot nella stessa transazione dell'INSERT senza modificare le RPC o le colonne condivise col Call Center legacy. |
| `056_operazioni_sensibili_admin.sql` | Migration post-deploy: rende `post_vendita_gestione_rimborsi` scrivibile soltanto dalla service role, limita la relativa RPC di generazione codice al backend e aggiunge un trigger che consente di introdurre `vendita_apri_chiudi.stato='KO'` soltanto ad admin o service role. Dal 2026-08-27 `mark_apri_chiudi_ko` è un'azione backend per tutti gli account autenticati attivi e usa la service role dopo il controllo JWT; il trigger continua a bloccare le scritture browser dirette dei non-admin. |
| `057_deduplica_anagrafiche.sql` | Consolida 7 duplicazioni anagrafiche certe dovute a zero iniziale P.IVA omesso, carattere di controllo CF errato o identificatore import manifestamente invalido. Completa il survivor, sposta tutte le 19 FK effettive, registra il loser completo in `vendita_log_modifiche` e poi lo elimina. Le omonimie con CF/P.IVA validi distinti non vengono toccate. |
| `058_integrita_e_audit_punteggi.sql` | Aggiunge e valida 3 CHECK di coerenza per componenti/totali gara, extra e colonne legacy; crea `vendita_audit_punteggi()` + trigger AFTER per registrare ogni nuovo contratto e ogni futura variazione dei quattro componenti in `vendita_log_modifiche`. |
| `059_deduplica_anagrafica_test_case.sql` | Consolida l'ultimo doppione tecnico case-insensitive `TEST`/`test`, due righe di collaudo prive di riferimenti operativi. Conserva la riga più vecchia, aggiorna dinamicamente ogni FK reale e audita integralmente il loser prima della cancellazione. |
| `060_ripristina_bonus_assicurazioni_annuali.sql` | Ripristina 0,5 punti su 3 Assicurazioni Annuali di luglio: il vecchio bug di verifica aveva azzerato il bonus e il riallineamento successivo al solo catalogo base non poteva ricostruirlo. Guardie su ID/stato/bonus, ricalcolo totali via trigger e marcatura dei 3 audit generati dalla migration 058. |
| `061_ripristina_opzione_iliad_snapshot.sql` | Ripristina ID e nome dell'opzione MNP Iliad da 1 punto su 7 contratti Mobile: il punteggio era già corretto, ma il vecchio flusso di verifica aveva perso i metadati opzione. Evidenza verificata sui 7 PDA (`Operatore attuale: Iliad Italia`), copia SIM presente, associazione offerta-opzione valida e audit esplicito per ogni riga. |
| `062_controllo_lg_esiti_manuali.sql` | Aggiunge a `post_vendita_controllo_lg` origine dello stato, blocco CSV, motivazione/autore/data dell'esito manuale e audit dello sblocco. CHECK di coerenza, indice parziale e trigger DB consentono la gestione manuale soltanto ad admin/service role e impediscono agli operatori di sovrascrivere una riga protetta. |
| `063_compilatore_disdette.sql` | Crea la tabella server-only `disdette_generate` per lo storico minimo dei quattro moduli di recesso e il bucket privato `disdette-files` (PDF, max 5 MB). Revoca ogni accesso diretto a `anon`/`authenticated`: generazione, elenco e signed URL passano esclusivamente dalla function autenticata `gestisci-disdette`. Migration additiva e isolata dalle tabelle condivise col Call Center. |
| `064_disdette_duplica_ricerca.sql` | Estende soltanto `disdette_generate` con `utenza` e `dati_compilazione jsonb`, entrambi server-only, per mostrare il numero cessato e duplicare i dati tra SIM/Fisso dello stesso cluster. Non modifica `anagrafica`: la ricerca CRM è una lettura autenticata eseguita dalla Function. |
| `065_kona_ai_guardian.sql` | Crea le quattro tabelle server-only del primo agente KONA AI Guardian: incidenti, messaggi, approvazioni e sessione Telegram. Revoca ogni accesso diretto ad `anon`/`authenticated`, conserva audit delle decisioni di Mirko e imposta a 90 giorni la scadenza obiettivo dei dettagli tecnici. Migration additiva e isolata dalle tabelle condivise col Call Center. **Applicata il 2026-08-10 a staging `blwgxrszvsoqcmcmhhqr` e production `lbgwamhjkjjfwgusafbi`.** |
| `066_kona_ai_tipologia_richiesta.sql` | Estende soltanto il dominio Guardian con `kona_ai_incidenti.tipo_richiesta IN ('problema','miglioria')`, indice per tipo/stato e indice univoco dell'approvazione attiva `prepara_fix`. Le righe esistenti diventano `problema`; nessuna tabella CRM o Call Center viene modificata. **Applicata il 2026-08-10 a staging `blwgxrszvsoqcmcmhhqr` e production `lbgwamhjkjjfwgusafbi`.** |
| `067_kona_ai_codex_esecuzioni.sql` | Crea `kona_ai_esecuzioni`, tabella server-only per il contratto operativo delle esecuzioni Guardian/Codex: fase, stato, workflow, commit, branch, pull request, heartbeat, timeout ed esito. Include un indice univoco per impedire due esecuzioni attive dello stesso tipo sulla stessa richiesta. Additiva e isolata dalle tabelle CRM/Call Center. **Applicata il 2026-08-11 a staging `blwgxrszvsoqcmcmhhqr` e production `lbgwamhjkjjfwgusafbi`.** |
| `068_kona_ai_observer.sql` | Aggiunge il dominio server-only del Guardian Observer: `kona_ai_eventi_tecnici` (eventi già ripuliti, retention 30 giorni), `kona_ai_segnali` (fingerprint e soglie), `kona_ai_notifiche` (outbox Telegram con retry) e `kona_ai_observer_checkpoint` (checkpoint/budget). Estende in modo additivo i tipi di `kona_ai_esecuzioni` con `analisi_automatica` e `scansione_migliorie`; non modifica tabelle CRM/Call Center. **Applicata il 2026-08-11 a staging `blwgxrszvsoqcmcmhhqr` e production `lbgwamhjkjjfwgusafbi`.** |
| `069_baseline_allineamento.sql` | **Baseline di allineamento** (NON applicare su produzione). Recupera il drift non tracciato dello schema `public`: 18 tabelle, 62 colonne, 73 policy RLS, 32 function, 32 trigger, 53 indici, 2 viste, 1 sequence. Da applicare solo su database puliti dopo 001–068. |
| `070_comuni_istat_normalizzazione_anagrafica.sql` | Crea il catalogo server-only `mirox_comuni_istat` con 7.893 comuni ufficiali aggiornati al 21/02/2026, RLS senza accesso browser e indice per autocomplete prefix. Aggiunge su `anagrafica` il trigger sintattico non bloccante `trg_anagrafica_normalizza_localita`, che uniforma maiuscole, spazi, apostrofi ed entità HTML su INSERT/UPDATE senza rifiutare località legacy. **Applicata il 2026-08-26 a production `lbgwamhjkjjfwgusafbi`.** |
| `071_bonifica_localita_anagrafica.sql` | Bonifica transazionale delle località storiche: 1.094 aggiornamenti verificati (formato, province derivabili, accorpamenti/frazioni e decisioni manuali), eliminazione della sola riga isolata `ALTEDO` e conservazione delle due anagrafiche con storico tramite azzeramento della località errata. Crea `mirox_anagrafica_localita_audit`, server-only e con RLS, includendo lo snapshot recuperabile del record eliminato. Le 119 province con sigla corrente ma in conflitto restano intenzionalmente escluse. **Applicata il 2026-08-26 a production `lbgwamhjkjjfwgusafbi`.** |
| `072_limita_telefoni_cb_dashboard.sql` | Allinea `TELEFONI CB` di Gare Individuali e Avanzamento Mensile al KPI Customer Base Consumer: conta soltanto `Telefono Incluso` con dispositivo associato e `tipo_acquisto` VAR o Finanziamento, escludendo Cambi Piano e Caring. |

| `20261005185700_mirox_ai_target.sql` | Nuove `mirox_target_sessioni` e `mirox_target_jobs` server-only: memoria, lease, coda con dedupe/checkpoint e stato incerto. RLS e grant espliciti alla sola service role; nessun cambio a tabelle CC/RPC esistenti. Migration applicata il 05/10/2026 a production `lbgwamhjkjjfwgusafbi`; versione locale allineata al registro Supabase. RLS e privilegi anon/authenticated/service_role verificati. |
| `20261027172616_verifica_automatica_contratti.sql` | Verifica documentale: configurazione default collaudo, lavori/esiti, CSV, letture cache, audit/outbox privati, nuovi trigger/RPC solo vendita. **Applicata production27/10, versione20261027172616**. PGlite e rilettura grant/configurazione riusciti; nessuna modifica CC o stato contratto. |
| `20261018180938_compilatore_subentri.sql` | Crea `subentri_generati` con bozze idempotenti private per operatore, manifest allegati immutabile, snapshot e indice dei PDF generati; bucket privato `subentri-files` per PDF/JPEG/PNG max 4 MiB. RLS e grant solo service role, nessuna policy Storage browser, nessuna modifica alle tabelle condivise. **Applicata e verificata il 18/10/2026 su production `lbgwamhjkjjfwgusafbi`**; anon/authenticated senza SELECT/INSERT, archivio inizialmente vuoto. |
| `20261018184140_subentri_modalita_compilazione.sql` | Aggiunge `subentri_generati.modalita_compilazione` con valori `invia_pratica` (default compatibile con lo storico) e `standard`. CHECK documenti condizionale: 3–12 file per Invia pratica, array vuoto per standard. **Applicata e verificata il 18/10/2026**: casi validi/invalidi provati in transazione con rollback, zero record conservati; RLS/grant/bucket e tabelle CRM/CC invariati. Pubblicazione delle due modalità richiesta il 19/10/2026; esito nel promemoria. |

Dal 05/10 i nuovi report Target salvano in `messaggi` una stringa vendite e due
oggetti immagine (SVG, dimensioni, caption e testo alternativo). Il JSONB array
esistente li supporta: nessuna nuova migration. PNG non salvati nel DB/Storage,
memoria conversazione solo testo e compatibilita con i job precedenti stringa.
Gli intenti AI di invio sono risolti prima di salvare i messaggi: richieste
libere e cron conservano gli stessi snapshot/formati e checkpoint esistenti.

## Bootstrap esclusivi staging

| File | Cosa introduce |
|---|---|
| `20261005110504_guardian_owner_conversation.sql` | Memoria degli ultimi 30 messaggi Telegram del proprietario nella colonna JSONB `conversazione` di `kona_ai_telegram_sessioni`. Additiva/server-only, nessun cambio grant/RLS o tabelle condivise. **Applicata e verificata production il 05/10/2026**, su richiesta esplicita del proprietario. Nome timestamp generato da CLI per evitare collisioni Call Director. |
| `staging/001_guardian_bootstrap.sql` | Bootstrap one-shot del Supabase `Mirox CRM - Staging` (`blwgxrszvsoqcmcmhhqr`): crea la sola tabella `profili` minima per Auth/Guardian, con SELECT autenticata limitata al proprio UUID. Un guard interrompe l'esecuzione se `public` contiene gia' tabelle, quindi non puo' essere applicato accidentalmente al production corrente. Non crea utenti e non copia dati. |

## Linee guida

- **Non aggiungere nuove migrazioni** senza coordinarle con l'utente
- Per nuove modifiche schema: applicare via SQL Editor Supabase E aggiungere il file qui con prefisso numerico progressivo (`015_`, `016_`, ...) oppure timestamp generato con `supabase migration new` per evitare collisioni tra filoni
- **Anche** RLS policies, RPC, trigger, viste e indici vanno salvati in un file `.sql` con prefisso progressivo, come tabelle e colonne. L'eccezione precedente ("possono evolvere senza file") è rimossa: è la causa del drift recuperato dalla migration `069`
- Quando si aggiunge un nuovo file `.sql` in questa cartella, **aggiornare contestualmente la tabella "Elenco file"** sopra (regola di manutenzione documentale — vedi sezione "Manutenzione di questa guida" in `../CLAUDE.md`)

## Registro aggiornamenti

- **2026-11-22, censimento da Subentri**. Migration sorgente `20261122163641_subentri_censisci_anagrafiche.sql`, applicata e riletta in produzione come `20261122164822` su autorizzazione. Aggiunge la RPC `subentri_finalizza_con_anagrafiche`, INVOKER e con esecuzione solo service role. Dopo upload e controllo dei file, blocca la riga di bozza del proprietario, inserisce i due soggetti se assenti in `anagrafica` e rende generato il subentro nella stessa transazione. Il confronto usa CF/P.IVA normalizzati e il vincolo univoco esistente protegge gli inserimenti concorrenti. Reinvii e pratiche già generate sono idempotenti. Lo snapshot Subentri conserva il codice cliente testuale, inclusi punti e simboli. Dal 26/11/2026 la Function applica il limite di 10 caratteri a nuove compilazioni e finalizzazioni di bozze con modulo. Lo storico dei PDF già generati resta consultabile anche per gli snapshot che superano il nuovo limite. La regola è applicativa e non richiede migration. Non modifica righe anagrafiche già esistenti, tabelle/trigger/grant CC o policy. Nessun backfill e 1928 fuori perimetro. Verificati esecuzione negata ad anon/authenticated e metadati e privilegi delle due tabelle invariati.

- **2026-11-21–22, nuove tipologie Subentri Mobile**. Migration `20261121083215_subentri_privato_mortis_causa.sql` su `subentri_generati`, applicata e riletta su production come `20261122104944` con autorizzazione esplicita. Ammette Privato a Privato, Privato a Microbusiness, Microbusiness a Microbusiness e 1928 a Privato. Aggiunge CF cedente privato, P.IVA ed eventuale ragione sociale del cessionario Microbusiness e flag mortis causa. Richiede P.IVA distinte tra Microbusiness. Il manifest Invia accetta 2–8 file tra privati ordinari, 4–12 per Privato a Microbusiness mortis causa, 4–12 tra Microbusiness ordinari, 5–12 tra Microbusiness mortis causa e 3–12 negli altri casi. La Function verifica i gruppi richiesti, incluse le due visure distinte tra Microbusiness e il certificato di morte per mortis causa. Standard conserva manifest vuoto. 1928 a Privato accetta solo Invia pratica con 3–12 file nei gruppi rappresentante legale, visura azienda e nuovo intestatario. Lo stato archiviato richiede verifica dei tre gruppi e timestamp di chiusura. Il record contiene manifest e metadati operatore, con dati del modulo ridotti al tipo e colonne PDF/identificativi nulle. Lo storico comprende PDF generati e pratiche 1928 archiviate. Il CHECK mortis richiede fino a quattro numeri e due pagine a generazione conclusa. Provata in PGlite sulle migration precedenti, storico di prova, RLS e privilegi. La rilettura production conferma archivio vuoto, RLS attiva, privilegi e bucket identici e zero oggetti.

- **2026-11-21, riepilogo Subentri**. Il popup introduttivo riporta le indicazioni del proprietario e il percorso ASK. Le modalità di compilazione e i relativi manifest seguono i vincoli delle migration del 18/10.

- **2026-10-18, ricerche Subentri**: modifica solo applicativa, nessuna migration/schema/RLS o scrittura anagrafica. La Function accetta esclusivamente P.IVA completa per il cedente e CF personale completo per il subentrante, normalizza maiuscole e cerca il solo `cf_piva` esatto (case-insensitive), mantenendo il filtro cluster. Il browser presenta l’intestatario selezionato al posto della ricerca, con Annulla indipendente.

- **2026-10-18, Compilatore Subentri**: migration `20261018180938_compilatore_subentri.sql` generata dalla CLI e conservata in `/database/`, applicata su autorizzazione allo sviluppo completo. Nuova tabella/bucket isolati senza FK, trigger, RPC o modifiche RLS a tabelle CRM/CC. RLS ON senza policy e nessun privilegio anon/authenticated; service role autorizzata. Bucket privato, MIME/limite riletti, zero record reali. Advisor aggiunge soltanto [INFO intenzionale RLS senza policy](https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy) sulla nuova tabella; avvisi preesistenti invariati. Backend e browser collaudati con dati sintetici, pubblicazione codice autorizzata il 18/10/2026, esito nel promemoria.

- **2026-10-05, identita per contratto**: nessuna migration/schema/RLS modificati. Nuovi carrelli: PDF distinti e INSERT batch in `vendita_documenti` per tutti i contratti, controllo copertura prima di `finalize`. Bonifica autorizzata dal 01/07/2026 Europe/Rome con `scripts/backfill-identita-contratti.js`: solo aggiunta di record/copie mancanti, SHA256/readback, originali invariati e UNIQUE `(storage_bucket, storage_path)` rispettata. `--same-client` e un'eccezione esplicitamente autorizzata dal proprietario per il PDF piu recente di uno stesso `anagrafica_id`. Piano/provenienza e risultati in `.backup-private/identity-backfill/`, mai nella build/Git. Esito finale nel promemoria e in `docs/IDENTITA_CONTRATTI_2026-10-05.md`.

- **2026-09-01**: applicata su production la migration `072`. Le due metriche `TELEFONI CB` (`gara_individuale` e `avanzamento_standard`) usano ora la stessa regola del KPI Customer Base Consumer. La verifica su agosto 2026 riconcilia entrambe a 58 telefoni, escludendo 8 Cambi Piano TIED e 3 Caring Mobile prima inclusi nel totale 69.
- **2026-08-27**: modifica frontend/backend senza cambio schema. Nel riepilogo Apri/Chiudi il passaggio `IN CORSO` → `KO` è disponibile a tutti gli account autenticati attivi tramite `mark_apri_chiudi_ko`; la Function verifica ancora lo stato corrente e aggiorna con service role. Il trigger della migration `056` resta invariato e continua a bloccare le scritture dirette dei non-admin.
- **2026-08-26**: applicata su production la migration `071` dopo simulazione integrale in rollback. Verifica post-migration: 1.094 update e 1 delete nell'audit, 8.808 anagrafiche residue, zero comuni non riconosciuti tra i valori ancora compilati, `CAPITELLO` riallineato a `CONCAMARISE (VR)`, `ALTEDO` eliminata e tutti i 7 riferimenti storici delle due anagrafiche non determinabili conservati. `mirox_anagrafica_localita_audit` ha RLS attiva, nessun grant browser e accesso SELECT solo service role; l'unico advisor specifico è l'INFO intenzionale `rls_enabled_no_policy`.
- **2026-08-26**: applicata su production la migration additiva `070`. Verifica post-migration: 7.893 comuni nel catalogo ISTAT server-only, zero grant ad `anon`/`authenticated`, RLS attiva, indice prefix utilizzato dalla query di autocomplete e trigger sintattico testato su tabella temporanea (`boschi sant&#039;anna` + `vr` → `BOSCHI SANT'ANNA` + `VR`). Nessuna riga cliente è stata riscritta dalla migration.
- **2026-08-22**: generata e tracciata la migration di baseline `069_baseline_allineamento.sql`, che recupera il drift dello schema `public` accumulato dalle modifiche fatte a caldo prima del tracciamento. Non applicata su production (gli oggetti esistono già); serve a riprodurre lo stato attuale su database puliti e come punto di partenza per il tracciamento futuro.
- **2026-08-10**: attivato Guardian sul production `lbgwamhjkjjfwgusafbi` applicando le migration additive `065` e `066`. Verifica post-migration: 4 tabelle Guardian, RLS attiva su tutte, zero grant ad `anon`/`authenticated`, default e CHECK problema/miglioria e indice univoco `prepara_fix` presenti. Nessuna tabella condivisa col Call Center modificata.
- **2026-08-10**: creato il progetto Supabase separato `Mirox CRM - Staging` (`blwgxrszvsoqcmcmhhqr`, `eu-west-3`) e applicati, in quest'ordine, `staging/001_guardian_bootstrap.sql`, `065_kona_ai_guardian.sql` e `066_kona_ai_tipologia_richiesta.sql`. Il controllo post-migration conferma RLS attiva, nessun privilegio Guardian per `anon`/`authenticated`, colonna `tipo_richiesta` con CHECK problema/miglioria, indici Guardian attesi, accesso completo della sola `service_role` e nessun dato CRM copiato. E' stato poi creato il solo account Auth di Mirko e il corrispondente profilo `admin`.
- **2026-08-11**: applicate sul Supabase staging `blwgxrszvsoqcmcmhhqr` e poi sul production `lbgwamhjkjjfwgusafbi` le migration additive `067_kona_ai_codex_esecuzioni.sql` e `068_kona_ai_observer.sql`, dopo verifica del dominio Guardian esistente. Il controllo production conferma 5 tabelle Observer/Codex, RLS attiva su tutte, zero grant ad `anon`/`authenticated` e il vincolo aggiornato sui tipi di esecuzione. Nessun dato CRM e nessuna tabella condivisa Call Center sono stati modificati.
- **2026-08-11**: corretto l'export del collector telemetria, che veniva importato dal worker Guardian e causava un errore runtime Netlify `handler is not defined`; il fix è incluso nel rilascio production insieme ai controlli di separazione HMAC tra worker staging e production.
- **2026-10-18**: Compilatore disdette: prima scelta del tipo di modulo, poi ricerca cliente obbligatoria nel frontend, anche entrando da duplicazione. Ricerca senza risultati apre il modulo scelto vuoto per la compilazione completa manuale; errori non sbloccano il form. Riusa `gestisci-disdette`, `disdette_generate` e il bucket esistenti: nessuna migration, scrittura anagrafica o modifica schema/RLS.
- **2026-08-07**: migrations `063` e `064` applicate su production. La `063` aggiunge `disdette_generate` e il bucket `disdette-files`; la `064` estende soltanto quella tabella con numero cessato e snapshot server-only. Nessuna delle due modifica tabelle, RPC o policy del Call Center condiviso.
- **2026-07-27**: migration `062` applicata su production. Controllo L&G distingue gli stati CSV dagli esiti manuali admin-only, conserva motivazione/autore/data e impedisce agli upload successivi di sovrascrivere una riga protetta finche' un admin non riattiva esplicitamente l'automatismo.
- **2026-07-26**: migrations `057`–`061` applicate su production. Otto duplicazioni anagrafiche certe consolidate (8.477 → 8.469 record), incluse le due righe di collaudo `TEST`/`test`; tutte le FK spostate e loser auditati, nessuna omonimia con identificativi validi distinti è stata unita. L'audit di 247 contratti luglio ha confermato gli 8 totali zero legittimi, corretto 3 Assicurazioni Annuali rimaste senza bonus 0,5 e ripristinato l'opzione Iliad su 7 contratti il cui punto era già corretto. Attivati CHECK e audit permanente dei punteggi.
- **2026-07-26**: migration `056` applicata su production dopo il deploy di `gestisci-operazioni-post-vendita`. Al momento del rilascio rimborso manuale e passaggio Apri/Chiudi a `KO` erano entrambi esclusivamente admin; la regola applicativa del KO è stata poi estesa agli account autenticati il 2026-08-27, senza modificare il trigger DB.
- **2026-07-26**: migration `055` applicata su production. Ha ridotto a 24 mesi la scadenza di 170 documenti privacy confermati (nessuna scadenza immediata), attivato il rate limit pubblico persistente e aggiunto la prenotazione appuntamenti atomica. È additiva sulle tabelle Call Center condivise: non modifica `get_slot_disponibili` né colonne/RPC esistenti.
- **2026-07-26**: migrations `053` + `054` e refactor frontend/backend. La `053` contiene bonifica storico, indice anti-duplicati, hardening RPC e alias v2; la `054` è deliberatamente post-deploy e chiude le RLS di scrittura browser. Upload PDF dei moduli operativi e PDF/immagini per Segnalazioni via `upload-documento-modulo`/`MiroxStorageUpload`; Verifica Contratti via `gestisci-vendita-contratto`.
- **2026-08-21**: modifica solo frontend/test per il Simulatore Protecta. Il preventivo non viene inserito se l’upload non restituisce un `storage_path`; nessuna modifica allo schema Supabase o ai bucket. Gli sconti separati su anticipo e rata sono salvati nel JSONB `vendita_simulatore_protecta.preventivo_payload.calcolo` insieme ai valori originali/applicati; con finanziamento la rata viene confrontata tramite la tabella finanziaria e può restare invariata se il totale non cambia fascia.
- **2026-08-21**: la stessa struttura JSONB conserva anche `totale_sconto_attivo`, `totale_sconto` e `scadenza_preventivo`: il totale sconto è un'evidenza manuale indipendente dai calcoli, mostrata in grande nel riepilogo/PDF, mentre la scadenza è un testo manuale riportato tra canone totale mensile e rimborso detrazione fiscale con dimensione maggiore. Nessuna migration Supabase è richiesta.
- **2026-07-25**: hardening applicativo senza modifica schema. Il wizard propaga correttamente `codice_rivenditore` e i campi reinserimento; il backend valida il reinserimento nello stesso mese solare e stato post-vendita, deriva operatore/upload dal JWT e usa il ciclo pratica `bozza` → upload → `finalize` con rollback compensativo su errore. `upload-vendita-documento` verifica PDF e relazioni tra UUID. Nessuna migration Supabase richiesta.
- **2026-07-02**: modifiche solo frontend/mailer, nessun cambio schema Supabase. Aggiornati layout `dashboard_pezzi` con larghezza tabella fissata a 622px (270px offerte + 4 colonne operatori da 88px), redirect post-invio e validazione cluster `Turista` di `upload-contratti-vendita` (indirizzo nascosto/non richiesto, opzione contratto non richiesta), favicon mancanti e link CTA delle email di comunicazione verso `https://www.mirox-crm.it`.
- **2026-07-02**: aggiunta cancellazione definitiva da Verifica Contratti senza nuova migration. La function admin-only `elimina-vendita-contratto` usa le FK/cascade gia' presenti (`vendita_documenti` e tabelle post-vendita su `vendita_contratti`) e rimuove gli allegati Storage; se la pratica resta senza contratti elimina anche `vendita_pratiche`. L'anagrafica non viene cancellata.
- **2026-07-03**: modifica solo frontend, nessun cambio schema Supabase. `js/mirox-upload.js` ora mostra anteprima PDF prima di mantenere file selezionati o trascinati nei moduli Upload Contratti, Switch SIM, Apri/Chiudi, Verifica Contratti, Segnalazioni e Dispositivo Comodato.
- **2026-07-03**: modifica solo frontend, nessun cambio schema Supabase. `moduli/verifica_contratti.html` aggiunge filtro per giorno specifico nelle tab Da Verificare e Verificati, calcolato su `vendita_contratti.data_contratto`.
- **2026-07-03**: modifica solo frontend, nessun cambio schema Supabase. `moduli/verifica_contratti.html` mostra e salva `vendita_contratti.convergenza` nel popup dettaglio dei contratti Fisso, usando la colonna gia' introdotta dalla migration 017.
- **2026-07-03**: modifica solo backend, nessun cambio schema Supabase. Per cluster vendita `Turista`, `garantisci-anagrafica` e `crea-vendita-pratica-carrello` salvano `anagrafica.cluster='Consumer'` e mantengono `vendita_contratti.cluster_cliente='Turista'`, evitando modifiche al CHECK della tabella condivisa `anagrafica`.
- **2026-07-03**: modifica frontend/backend, nessun cambio schema Supabase. Per cluster vendita `Turista`, `upload-contratti-vendita` nasconde/invia `email=null` e le functions `garantisci-anagrafica` / `crea-vendita-pratica-carrello` non richiedono email; per `Consumer`/`Business` resta obbligatoria.
- **2026-07-09**: nuovo modulo **Gare & Avanzamento** (migrazioni 038 + 039). Dashboard Pezzi passa a 3 tab: Day by Day (invariata), Gare Individuali (una tabella per operatore `in_gara` con ATTUALE / OBIETTIVO / COMPENSO) e Avanzamento Mensile (3 sezioni Standard / P.IVA / Extra con pezzi per operatore, punteggio, andamento %, eccedenza). Nuova pagina admin `admin-gare.html` con editor visuale scaglioni + bonus una tantum e bottone "Duplica dal mese precedente".
- **2026-07-09**: alias tra profili (migrazione 040). `profili.alias_di` unifica due account della stessa persona ai fini di Dashboard Pezzi, Gare e report. Trigger BEFORE INSERT/UPDATE su 9 tabelle riscrive `operatore_id` sul canonico; RPC `applica_alias_backfill` riassegna anche il pregresso. In `admin-utenti.html` nuova colonna "Alias di" con dropdown + backfill guidato.

### Baseline Guardian settembre (05/10/2026)

Intervento applicativo documentato in `../docs/GUARDIAN_BUG_SETTEMBRE_2026.md`.
Non modifica schema, RPC, RLS o dati commerciali/consensi reali. Dopo deploy
verificato aggiorna solo gli stati dei casi Guardian KG8–21 e dei segnali
collegati, aggiungendo messaggi di audit. Storico messaggi/esecuzioni conservato;
incidenti tecnici mitigati e scansioni fallite sono archiviati con motivazione,
non dichiarati bug risolti. Nuovi eventi sono separati dal commit di rilascio.

### Guardian: conferma finale Telegram, 05/10/2026

Nessuna nuova migration: `kona_ai_approvazioni.risultato.release_contract` lega
l’approvazione al commit patch, base main, PR e test; la transizione condizionale
`in_attesa` → `approvata` è consumabile una volta sola. L’esecuzione di rilascio
usa lo stesso UUID, conserva il contratto nell’audit e chiude l’incidente soltanto
dopo verifica del commit distribuito e salute Guardian. Notifica persistente in
`kona_ai_notifiche`. Tabelle CRM/Call Center, schema, grant e RLS invariati.

### Guardian: coda vocali, 06/10/2026

`20261006190000_guardian_voice_jobs.sql` aggiunge solo `kona_ai_vocali_jobs`:
file/update ID univoco, incidente originale, trascrizione/risposta, checkpoint
invio, lease e massimo cinque tentativi. Indice parziale: una elaborazione per
chat. RLS e grant solo service_role; nessuna modifica schema/RLS a tabelle CRM,
Call Center o Target. Applicata e verificata production il 06/10/2026 prima del deploy: RLS attiva,
privilegi browser assenti e indice univoco presenti. Riclassificazione usa le colonne esistenti
`tipo_richiesta`/`riepilogo_ai` e audit, senza ulteriori DDL.

Guardian06/10: collegamento `kona_ai_messaggi.voice_job_id` UUID con unicita
per autore; `id` messaggio resta bigint GENERATED ALWAYS e non va fornito
dal client. Migration additiva `20261006194000_guardian_voice_message_link.sql`,
privata Guardian, senza cambi CRM/Call Center. Errori coda distinguono fase e
codice tecnico ripulito, senza stampare testo dei vocali o segreti.

Guardian06/10: il consenso allo sviluppo e alla prosecuzione dei test e' conservato
nel JSON `risultato.development` di `kona_ai_approvazioni`/`kona_ai_esecuzioni`: hash
requisito, owner, sorgente e ID messaggio/job. Il worker non puo' attribuirsi questa
autorita' con il risultato. Nessuna migration o modifica alle tabelle CRM/CC;
restano RLS server-only e vincoli delle esecuzioni attive esistenti.

Guardian06/10: le richieste di catalogo/Day by Day/gare ricevono uno snapshot
read-only (offerte, metriche e righe giornaliere, massimo250 per tabella,
troncamento esplicito), senza dati clienti o segreti. Punteggi/regole nuovi non
vanno inventati: conservare gli esistenti o chiedere una sola scelta concreta.
Le proposte SQL di configurazione dati possono essere conservate in PR draft
con `manual_review/blocked`, test locali e notifica persistente. Il workflow
non esegue SQL e la conferma finale continua a rifiutare database/*.sql.
La revisione resta separata da Codex. Un piano catalogo validato e vincolato
alla versione puo essere applicato dal rilascio dopo la conferma finale Telegram. Secret,
workflow, dipendenze e deploy rimangono bloccati prima del push della patch.

## Proposta Customer Base con telefono (06/10/2026)

`../netlify/functions/_lib/guardian-catalog-kg23.json` è una configurazione dati
transazionale, non una migration schema: propone due offerte Consumer Customer
Base (`Cambio Piano + Telefono Finanziato` e `Cambio Piano + Telefono VAR`) a 1
punto complessivo ciascuna, con dispositivo abilitato, e due righe Day by Day
separate per `Finanziamento` e `VAR`. L’applicazione tramite RPC richiede conferma finale Telegram e precondizioni
sulle righe attese, senza SQL libero. Non è ancora attivo.

### Guardian: piano catalogo revisionato e conferma Telegram

La migration `20261006182105_guardian_reviewed_catalog.sql` aggiunge due RPC,
senza alterare schema/RLS CRM o tabelle CC. `guardian_catalog_apply_v1` e' il
core privato, senza EXECUTE per service_role/anon/authenticated;
`guardian_apply_reviewed_catalog` e' service-only e richiede lease, SHA, test,
revisione Codex locale e consenso finale Telegram non scaduto. Accetta solo
inserimenti `vendita_offerte`/`dashboard_righe_giornaliera` e aggiornamenti
`regola` delle righe giornaliere con precondizioni su nome/regola; massimo10
operazioni per gruppo, nessun DELETE, SQL libero, DDL, RLS, RPC o dati clienti.
Il piano serializzato/hash e la revisione vivono nel JSON dell'approvazione patch
server-only, vincolati alla head SHA. Il workflow non puo' attribuirsi la revisione.
La conferma finale mostra anche il piano dati; cambi a head/piano/requisiti
invalideranno l'approvazione. Il rilascio controlla merge e SHA online prima
di applicare il piano in una transazione; verifica salute prima di chiudere.
Checkpoint nell'approvazione finale impedisce duplicati. Un fallimento dati
lascia la richiesta aperta e non viene dichiarato un rilascio riuscito.
Migration applicata/riletta06/10: privilegi verificati, core e rollback dopo
precondizione fallita collaudati in transazioni annullate,0record sintetici residui.

KG23: il piano JSON backend aggiunge2offerte Consumer/2righe Day by Day a1punto
complessivo. Aggiorna soltanto le regole delle righe telefono14/15 per escludere
le nuove combinazioni, preservando tutti i telefoni storici. Il helper condiviso
`js/customer-base-device.js` vincola dispositivo obbligatorio e tipo acquisto
Finanziamento/VAR nel wizard e server; altre offerte restano immutate. Script
SQL iniziale non eseguito e sostituito da piano revisionato, non da SQL spostato.
Applicazione subordinata alla conferma finale Telegram e alla head SHA verificata.

Convenzione piani catalogo Guardian: solo `netlify/functions/_lib/guardian-catalog-<codice>.json`; il validator li classifica catalog_required/manual_review/blocked, come le proposte SQL. Senza revisione server legata alla head non si puo proporre il rilascio del piano.


Guardian vocali06/10 sera: il download Telegram mantiene i byte Ogg originali
ma usa filename `vocale.ogg` e MIME `audio/ogg`, anche quando getFile restituisce
`.oga`; la API richiede metadati formato riconoscibili. Parametro `languages[]`
solo per `gpt-transcribe`, `language` per i modelli precedenti configurati.
Errori OpenAI persistiti come codici ripuliti (HTTP/formato/chiave/quota), senza
messaggi grezzi; un errore4xx permanente sospende il singolo vocale e permette
al successivo di procedere. Timeout/429 restano ritentabili e in ordine.
“Aprimi una nuova richiesta” crea subito il caso e collega la sessione prima del
vocale successivo; il primo dettaglio sostituisce il testo provvisorio. Nessuna
modifica di schema, segreti, modello predefinito o conferme di pubblicazione.

## Ricevuta barcode nell’upload (09/11/2026)

La Function `verifica-identita-upload` salva nel JSONB esistente `vendita_pratiche.identita_verifica_upload` la ricevuta v1 con `flusso: "barcode"`. Il payload firmato contiene esito CF, evidenza barcode, autore, digest dei PDF, fonti della PDA Business e, se presente, conferma manuale. Scadenza e data firma sono assenti nel nuovo flusso. Per VAR l’eventuale cittadinanza dichiarata resta parte della ricevuta per il permesso. Le ricevute precedenti restano compatibili; il verificatore successivo non riusa la ricevuta barcode come prova di scadenza. Nessuna migration, modifica a policy/RPC o aggiornamento automatico del Nome referente Business. [Guida upload](../docs/IDENTITA_UPLOAD_2026-10-28.md).

## Scanner documenti — migration applicata 29/10/2026

Sorgente `20261029201139_scanner_documenti.sql`, registrazione production
`20261029202906` (`scanner_documenti`). Aggiunge soltanto
`vendita_scanner_sessioni`: operatore UUID senza FK, snapshot cliente/pacchetto JSONB,
hash token e PDF, stato e scadenza; indici per operatore/scadenza e scadenza globale.
RLS ON, REVOKE PUBLIC/anon/authenticated, CRUD solo service_role. Nessuna RPC,
policy permissiva, modifica a tabelle condivise, nuovo bucket o dato cliente creato.
Temporanei nel bucket privato PDF-only esistente `contratti-vendita`, con path
derivato server; pulizia elimina il record soltanto dopo rimozione Storage riuscita.

CLI locale e versione ufficiale2.122.0 falliscono prima della generazione con
`ProfileLoadError: Unsupported Config Type ""`: timestamp UTC generato localmente,
SQL versionato ed eseguito tramite `apply_migration`, senza riparare lo storico.
Harness SQL PGlite isolato: ACL/RLS/vincoli/CAS e rifiuto authenticated verificati.
Live riletti RLS=true, anon SELECT=false, authenticated INSERT=false,
service_role CRUD=true,0sessioni. Advisor sicurezza stesse7categorie: solo INFO
`rls_enabled_no_policy`31→32 atteso per nuova tabella esclusivamente server.
Codice frontend/functions ancora locale; nessun push o test su documenti reali.
[Flusso, sicurezza e verifiche](../docs/SCANNER_DOCUMENTI_2026-10-29.md).

### Scanner29/10: recupero risposta ambigua, nessuna nuova migration

Il backend rilegge vendita_scanner_sessioni prima della compensazione di un
salvataggio con risposta persa: stato pronta/consumata e SHA del PDF corrispondente
preservano il file e rendono riuscito il retry. Se la rilettura fallisce, conserva
byte e riferimento per evitare cancellazioni di un commit forse riuscito. Gli errori
servizio sono503 per consentire il recupero PC. Nessuna modifica a schema, ACL,
RLS, bucket o dati production durante questo debug; prove su fixture/SQL isolato.

### Secondo debug scanner29/10 — API, schema invariato

Generazione QR prima della insert per evitare sessioni invisibili su errore locale;
CAS aperta→in_caricamento include expires_at>now dopo validazione PDF. Cancellazione
ripetibile del solo proprietario anche per sessioni annullate/scadute, mantenendo
sempre revocata la capability telefono. Creazione/download confrontano anche il
cluster e rifiutano UUID malformati prima di Postgres. Nessuna migration, RLS,
privilegio, bucket o dato production modificato in questo secondo debug.

### Preflight scanner30/10 — nessuna nuova migration

Riletti live vendita_scanner_sessioni:0righe,RLS ON,anon SELECT negato,authenticated
INSERT negato,service_role CRUD consentito; bucket contratti-vendita privato.
Configurazione verifica ancora collaudo,email_collaudo=true,0prove in coda e0in
corso al controllo. Nessun test cliente o scrittura production. Harness SQL locale
PGlite0.5.13/Node22 conferma ACL, vincoli e CAS. Il salvataggio delle copie in
vendita_documenti ora rilegge gli esiti insert incerti prima di compensare: righe
con SHA/perimetro corrispondenti vengono recuperate, nessuna eliminazione su
stato non rileggibile. Nessuna modifica a schema, RLS, RPC o tabelle CC.

### Recupero manuale identita30/10 — soltanto codice/JSON esistente

Nessuna migration o scrittura production durante il fix. Nella ricevuta JSON
identita_verifica_upload, crm_customer conserva lo snapshot letto prima dell’invio;
customer resta il payload del modulo. Il normale salvataggio anagrafica del create
non cambia. Conferma manuale senza OCR dopo errore mantiene autore/HMAC/hash dei PDF.
Business puo registrare business_identity.manuale=true, CF rappresentante verificato
dall’operatore e path/hash PDA; assertSources completa l’abbinamento codice contratto
prima dell’insert e verifica i file definitivi al finalize. Nessuna policy o colonna
aggiunta, nessuna modifica alle tabelle condivise CC o alla configurazione verifica.

Pubblicato31/10 con ff1737a, senza DDL o migrazioni. SELECT post-push conferma
modalita collaudo,email_collaudo=true; nessuna pratica o sessione di prova creata.

## Flusso Fisso17/11/2026 (DB e storico applicati, codice pubblicato)

`20261117072319_flusso_fisso_verifica.sql`: quattro colonne nullable su vendita_contratti (`tecnologia_fisso`, `professional_box`, `codice_cliente_fisso`, `codice_pos_fisso`), CHECK di ambito/tecnologie/suffisso/POS. Trigger di sincronizzazione dati postvendita e creazione diretta In Attivazione alla verifica completa; fallback legacy compatibile fino al rilascio frontend. La famiglia tecnologia postvendita resta legacy per report/CSV, la UI mostra il dettaglio dal contratto. Nessuna scrittura retroattiva implicita, variazione catalogo/punti/stati/RLS/CC/anagrafica. Piano dati separato `scripts/backfill-fisso.js`; applicazione protetta da versione/impronte e contesto verifica. QA: `scripts/check-fisso-flusso-sql.cjs` con PGlite0.5.13 e `scripts/check-fisso-ui.cjs` con DOM Node, dipendenze soltanto nello scratch. Stato applicazione effettiva nel promemoria.

Applicata/riletta production come20261117074610. Piano storico applicato dopo preflight con rollback:406contratti,393tecnologie,6ProfessionalBox e374codici nuovi univoci; POS/cliente406,13tecnologie mancanti e8codici duplicati non assegnati. Script generatore `scripts/prepara-backfill-fisso-sql.cjs` mantiene default ROLLBACK, versioni/documenti/CAS/impronte e contesto mirox.verifica_commit per non accodare riesami. Stati/punti/date/chat e13tabelle estranee verificati integralmente invariati; lettura indipendente406contratti/388controlli conferma0differenze estranee. Prove in .backup-private/fisso-20261117/ ignorata, senza dati clienti nei sorgenti. Nessun nuovo advisor; warning search_path della funzione Fissi risolto. Codice pubblicato17/11 con `f723b79`, CI44058306234 Linux/Windows verde e Netlify6afc21f116a31809fa4f3f3f verificato via HTTP; nessuna migration o riesecuzione dello storico pendente.

## Rettifica opzioni Mobile Business17/11/2026 — sola validazione API/UI

Scope Reload Exchange/Forever escluso Business nelle API create/update, dal cluster persistito o dal cliente validato server-side; campi estranei respinti prima delle scritture. Professional Cloud storico NULL resta sconosciuto e ora visibile come «Non rilevato»; No esplicito resta No. Nessuna migration, UPDATE, backfill generale, modifica RLS/CC/anagrafica o alle configurazioni di verifica. Lettura del caso segnalato conferma cluster Business corretto, entrambe le Reload false e Cloud in parte NULL. Il recupero13/11 era limitato ai26Mobile In attesa. Pubblicato17/11 con `569908f`: CI44181328711 LinuxNode22/Windows verde,832test; Netlify6afcc888ce64a2d763b1af86 online. HTTP12asset/HTML/script/stili/PrettyURL e3API401 verificati. Schema e dati production invariati.

Rettifica UI pubblicata17/11: Professional Cloud nei Campi specifici categoria usa checkbox e gestione come Reload Forever. Il payload generale invia professional_cloud/professional_cloud_gestione alle action update esistenti, con la validazione Cloud gia presente; NULL storico non toccato resta NULL. Nessun DDL, backfill o aggiornamento production durante questo intervento; scope Mobile/Fisso Business invariato. Codice pubblicato con `f9a8ec1`, CI837test/Linux/Windows e HTTP verdi.
