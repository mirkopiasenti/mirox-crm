# AGENTS.md — Guida per AI assistants

Questo file viene letto automaticamente all'avvio di ogni sessione Codex. Contiene il contesto necessario per essere subito produttivi senza ri-esplorare il repo.

## Ripresa del lavoro fra chat

**Procedura obbligatoria all'avvio di ogni nuova chat in questo progetto, prima di esplorare il repository:**

1. Leggere [`docs/STATO_LAVORO.md`](docs/STATO_LAVORO.md), risolto rispetto alla root del repository. Il link è un'istruzione di lettura: il contenuto del file va aperto esplicitamente.
2. Controllare branch, `git status --short` e `git log --oneline -20`. Confrontare lo stato reale con il promemoria; riconfermare soltanto le informazioni rilevanti che risultano cambiate o obsolete.
3. Per una richiesta di lavoro mirata, leggere soltanto i file coinvolti e le sezioni pertinenti delle guide. Una nuova chat, da sola, non richiede una scansione completa del repository o nuove interrogazioni ai servizi esterni. Ampliare l'analisi quando la richiesta, le dipendenze o i rischi lo richiedono. Se il promemoria manca, ricostruire il contesto necessario dalle guide e da Git, segnalando l'assenza.
4. A fine intervento aggiornare il promemoria nella stessa sessione con risultato, verifiche, punti aperti e prossimo passo. Mantenerlo intorno a 80 righe, sostituendo lo stato superato; le guide tecniche restano aggiornate secondo le regole sotto.

Il promemoria non sostituisce le regole di questa guida né la documentazione tecnica e non autorizza attività sospese o deploy. L'utente non deve incollarlo in ogni nuova chat aperta in questa cartella. Un altro checkout o worktree deve contenere questi file per applicare la stessa procedura.

## Cos'è questo progetto

**Mirox CRM Vendita** — modulo di gestione vendite e post-vendita di Konatech. Static HTML + Netlify Functions (Node) + Supabase Postgres.

---

## Manutenzione di questa guida (regola persistente)

**Regola fondamentale**: ogni task che modifica codice, struttura o regole del progetto deve aggiornare i file di documentazione (`README.md`, `AGENTS.md`, `database/README.md`) **nella stessa sessione**, prima di considerarsi concluso. Niente "lo aggiorno dopo" — il drift documentale si crea così e questa guida diventa inutile (è già successo con il vecchio `README_UNIFICATO.txt`).

### Tabella trigger → cosa aggiornare

| Cosa cambia nel progetto | Aggiorna |
|---|---|
| Stack, dipendenza npm, libreria JS condivisa | `README.md` (Stack + Struttura) + `AGENTS.md` (Architettura) |
| Struttura cartelle (nuova / spostata / rimossa) | `README.md` (Struttura) + `AGENTS.md` (Architettura) |
| Env var Netlify (nuova / rimossa / rinominata) | `README.md` (Env vars) |
| Pagina HTML aggiunta / rimossa / spostata | `README.md` (tabella moduli) + `AGENTS.md` (Flusso vendita se impattato) |
| Netlify function aggiunta / rimossa / rinominata | `README.md` (tabella Functions) + `AGENTS.md` (Architettura layer 2) |
| Tabella / colonna / vista / RPC / trigger / RLS / bucket Supabase | `AGENTS.md` (Mappa Supabase) + valutare migration in `/database/` + `database/README.md` |
| Nuova regola di business o validazione | `AGENTS.md` (Regole di business) |
| Nuova convenzione (path, naming, libreria d'uso obbligata) | `AGENTS.md` (Convenzioni) |
| Cron / schedule (nuovo / modificato / rimosso) | `README.md` (Schedulazioni) + `AGENTS.md` (Architettura layer 2) |
| Nuova "nota operativa consapevole" (limitazione nota, soluzione temporanea) | `AGENTS.md` (Note operative consapevoli) |
| Limitazione documentata risolta / password admin rimossa, ecc. | `AGENTS.md` (rimuovere o aggiornare la nota corrispondente) |
| Cambio modello permessi / ruoli / pagine pannello Admin | `AGENTS.md` (sezione "Pannello Admin Mirox") + `README.md` (sezione "Pannello Admin Mirox") |

### Uscita Vincenzo — richiesta14/11/2026, decorrenza novembre2026

Supera la presenza introdotta il02/11: Vincenzo (`c8c45da2-0cda-41eb-86cc-0272b8baa200`) è escluso da Day by Day, Gare Individuali e Avanzamento Mensile da novembre2026 e per tutti i mesi successivi, anche nei PNG/monitor/Target e nella selezione/copia obiettivi Admin. Nessuna sostituzione con Francesca, che resta soltanto fino a ottobre2026. Esclusi anche produzione/alias e compensi di squadra del cessato nel perimetro report; contratti e obiettivi restano assegnati al loro UUID originale. Profilo conservato, disabilitato e fuori gara, senza rimuovere Auth o ACL.

Personale usa l'identità stabile `vincenzo`: nascosta da elenco dipendenti, calendario, schede ore ed export da novembre2026. Configurazione e snapshot raw restano archiviati; proiezioni operative comuni client/server/PDF e merge server dei record cessati su ogni salvataggio proteggono i turni esistenti anche dai vecchi client. I nuovi mesi usano i dipendenti operativi; senza la coppia Matteo/Vincenzo non si impone o applica l'alternanza. I turni già salvati degli altri dipendenti restano invariati.

Il proprietario conferma14/11 che il CC deve dipendere dalla sola presenza di Matteo da novembre2026. La migration `20261114085607_uscita_vincenzo_planning_cc.sql` aggiorna soltanto il motore privato `presenza_v1` e la validazione alternanza della RPC privata planning `personale_salva_mese`; mantiene snapshot approvato, assenze/riposi/chiusure/offsite di Matteo, durata intera, fallback legacy senza prima pubblicazione, trigger/prenotazioni/RPC legacy/privilegi invariati. Nessun appuntamento cancellato o spostato. Script dati separato `configura_uscita_vincenzo.sql` con preflight e verifica integrale dello storico. Applicata/riletta14/11 come20261114090359; profilo disabilitato senza altre scritture dati, advisor invariati. Build789/789 e SQL113check verdi; pubblicato14/11 con e0d8752, CI43580607391 Linux/Windows eHTTP verdi. Stato in `docs/STATO_LAVORO.md`.

### Convenzione gare mensili (06/10/2026)

Rettifica UI richiesta04/11/2026 dopo il rilascio delle soglie: l'indicatore ! sui requisiti personali mancanti compare soltanto se almeno una riga della medesima scheda operatore mostra un compenso calcolato >=1EUR. Il controllo usa i valori prima del blocco del totale, non il totale pagabile, e non somma compensi singolarmente inferiori a1EUR; etichette/decurtazioni senza importo visibile non lo attivano. Tutte le gare vanno valutate prima di renderizzare gli avvisi, indipendentemente dall'ordine delle righe. Esiti personali OK verdi e KO rossi sempre in grassetto, con override CSS specifico che prevale sul colore `tbody td !important` del tema condiviso. Riepilogo e avvisi restano nel PNG; soglie, compensi, decorrenza e dati DB invariati. Modifica pronta in locale:74/74test gare/report/PNG e build verdi, confine0/0,99/1EUR, guadagno su altra riga/ordine inverso/altro operatore, etichette e somma di importi inferiori a1verificati. Riprodotto il conflitto CSS preesistente e verificate le priorita delle nuove regole. Suite completa642/642verde. Push richiesto04/11 e completato `3bf67e2`: CI41917579587LinuxNode22verde, Netlify6aeba5386a825ab30200cd78 online; HTTP200/SHA/stili e script inline identici, condizione>=1EUR e colori/peso800!important verificati; tema/core invariati. Nessun DB/browser.

Accesso bonus dal periodo novembre 2026, rettificato il 27/11. Ogni operatore deve raggiungere quattro soglie personali anche per i bonus squadra. Servono 10 Fissi e 10 Luce & Gas Consumer + Business, 1 Fisso Business incluso nei 10 Fissi e 10 punti Extra Gara P.IVA. I requisiti a pezzi usano il mese di firma, entrambi i negozi, alias canonici e soli inserimenti originali. La soglia in punti segue la metrica Extra Gara P.IVA dell’Avanzamento Mensile e somma solo i punti extra dell’operatore. Per la configurazione attiva valgono Business di Legnago, i filtri post-vendita P.IVA e il mese di attivazione per W3 Protetti. I punti conservano due decimali. Con 9,99 punti l’esito è KO, da 10 è OK. Ottobre 2026 e i periodi precedenti precedono l’introduzione delle soglie.

Se manca un requisito, il totale compensi è zero. Gli importi delle righe restano esposti. Riepilogo, unità, esiti e avvisi valgono per Dashboard e PNG. L’avviso sulla riga Partita IVA considera Extra Gara P.IVA e Fisso Business. Il minimo10 della singola gara Fisso e il relativo popup furono pubblicati il 04/11 con `72ee5ee`, CI41886971509 e 2670 obiettivi aggiornati su 890 mesi. La soglia Extra del 27/11 è applicativa e riusa la metrica attiva.

Avvicendamento account02/11/2026: Francesca disabilitata (`attivo=false`, `in_gara=false`), senza eliminare/rinominare il profilo o riassegnarne lo storico. Vincenzo Di Pietro usa il proprio account `c8c45da2-0cda-41eb-86cc-0272b8baa200`, nome UI `Vincenzo`, operatore attivo/in gara, ordine20 e permessi operativi/CC equivalenti, senza privilegi Admin. Nessun alias fra persone diverse. Script dati `database/configura_avvicendamento_vincenzo.sql` applicato/riletto production; obiettivi e contratti storici invariati. Il primo rilascio viste `b1f97c2` del02/11 era retroattivo ed e superato dalla correzione di decorrenza sotto descritta.

Correzione decorrenza04/11/2026: l'avvicendamento vale dal periodo `2026-11`. Fino a ottobre2026 incluso i report conservano Francesca, i suoi contratti, obiettivi e compensi; Vincenzo non e ammesso, neppure ai bonus squadra senza produzione personale. Da novembre compare Vincenzo e Francesca esce dalle tre schede. Lo stato account attuale non determina la presenza nei periodi storici: il core condiviso proietta i profili per UUID canonico e periodo, senza riattivare l'accesso di Francesca, rinominare account o modificare dati/obiettivi. Day by Day usa la data selezionata, Gare/Avanzamento/PNG/Admin il mese selezionato e Target il periodo richiesto; nessuna deduzione dal nome, dalla data odierna o da `created_at`. Anche la selezione e la copia obiettivi Admin devono rispettare la decorrenza, senza trasferire automaticamente gli obiettivi di Francesca a Vincenzo. Correzione pubblicata04/11: `08dcedb`, CI41851792451LinuxNode22 verde, Netlify6aeb467d157b9756ead0ee3a online;5asset e script Dashboard/Admin identici via HTTP. Suite finale633/633, replay storico identico al pre-cambio; nessuna scrittura DB. Il rilascio02/11 sopra descritto e superato nelle viste da questa regola.

Le variazioni di gara per un solo mese vanno salvate in `gara_obiettivi_mensili.compenso_regola`, senza cambiare le metriche globali e lo storico. La chiave opzionale `gara` contiene descrizione, `tipo_conteggio`, `punteggio_campo`, `codice_rivenditore` e allowlist degli ID canonici `operatori`; il compenso resta per ciascun destinatario dell'obiettivo mensile. Il DSL `obiettivi_combinati` contiene `importo` e `condizioni` con nome, soglia e regola matching: tutti i requisiti devono essere raggiunti, senza compensare una soglia con l'eccedenza dell'altra. Conteggio e compensi condividono il motore puro `js/dashboard-report-core.js` fra Admin e Dashboard; l'editor deve conservare gli override mensili. Gli script `database/configura_gare_YYYY_MM.sql` sono configurazioni dati transazionali, non migration schema, da applicare dopo la pubblicazione del motore compatibile e con verifica delle righe attese.

Selettore periodo Dashboard Pezzi04/11/2026: Gare Individuali e Avanzamento condividono `#monthToolbar`. I select hanno larghezza automatica che prevale sul100%globale, senza restringimento flex, spazio freccia e minimi150pxmese/96pxanno. Le coppie etichetta/campo sono raggruppate e vanno a capo sui display stretti. Solo UI, nessuna regola o dato gare cambiato; pubblicato04/11 con `3454cfe`, CI41859513225verde e Netlify6aeb50fdd37bd8459551ab7b online; CSS/markup/script inline e asset condivisi verificati via HTTP.

Replica gare richiesta04/11/2026: il proprietario conferma l'intera scheda Gare Individuali di ottobre come configurazione per novembre e tutti i mesi successivi, mantenendo anche gli altri obiettivi e compensi. Script dati `database/replica_gare_da_novembre_2026.sql`:22configurazioni per mese, novembre2026–dicembre2100 (890mesi,19580righe), cioe tutto l'intervallo futuro ammesso dal CHECK anno del CRM. Solo INSERT mancanti; profili/catalogo/righe preesistenti invariati, nessuna migration/cron/deploy. Nei nuovi destinatari e nelle regole Assicurazioni sostituisce Francesca con Vincenzo (UUID, allowlist e descrizione), senza alias o trasferimenti retroattivi. Avanzamento Mensile escluso per conferma esplicita. Preflight di default; rifiuta futuri discordanti, non sovrascrive modifiche manuali. Retry idempotente sul risultato atteso. Applicato e riletto production04/11:19580nuove righe/890mesi,0differenze dal modello ottobre rimappato,121righe preesistenti/catalogo/profili identici per impronta. Avanzamenti futuri non inseriti. QA PGlite0.5.13: preflight/rollback, copia totale/parziale, retry e rollback su conflitti/sorgente inattesa/uscente/effetti collaterali; motore reale novembre conferma TIED35=100,CB35+15=100(senza compensazione),Assicurazioni squadra10punti=50ciascuno. Lettura dal ruolo operatore22righe e indexscan mensile verificati. Copie prima/dopo solo in `.backup-private/replica-gare-20261104/` ignorata.

Info gare04/11/2026: solo da novembre in avanti i cinque popup usano descrizioni mensili compatte in `compenso_regola.gara.descrizione`. TIED separa le due frasi con una riga vuota; COSTUMER BASE mostra Bonus100EUR,35TelefoniCB(VAR e Finanziati) e15cambi piano Mobile(esclusiSOSCaring); PARTITA IVA aggiunge BONUS DI SQUADRA prima delle soglie esistenti; Assicurazioni mostra BONUS DI SQUADRA e50EUR-->10PUNTI; W3 conserva le due voci precedenti e aggiunge50EURperPROTECTABUSINESS. Gli a capo sono caratteri newline reali gia convertiti in `<br>` dal renderer, non HTML libero. Script `database/aggiorna_info_gare_da_novembre_2026.sql` con preflight di default:11570descrizioni/890mesi, solo testo e timestamp, controlli integrali sui campi finanziari e sugli altri record; catalogo e periodi precedenti invariati. Questo override descrittivo e successivo alla replica: un retry della replica originale puo rilevarlo come conflitto, mai sovrascriverlo. Applicato/riletto production04/11:11570descrizioni aggiornate; campi finanziari, altri record, storico/catalogo/profili identici per hash. QA PGlite0.5.13 con `scripts/check-info-gare-sql.cjs`: preflight/rollback/retry, rifiuto descrizioni personalizzate e rollback su mutazioni dei compensi/catalogo; renderer e click reali verificano tutti i cinque popup anche sui dati production riletti. Nessun codice runtime/deploy, snapshot in `.backup-private/info-gare-20261104/` ignorata.

Ottobre 2026: TIED individuali 35/100 EUR; CB individuale 35 telefoni Consumer VAR/Finanziamento + 15 cambi piano (Consumer `Cambio Piano - TIED`, Business `Cambio Piano - MOBILE`, equivalenza confermata dal proprietario), bonus unico 100 EUR. Assicurazioni: somma `punteggio_gara_totale` solo Legnago di Francesca/Matteo/Mirko (alias risolti), soglia 10, bonus 50 EUR a ciascuno. Esclusi reinserimenti; gli altri criteri e l'Avanzamento Mensile restano quelli esistenti. Configurazione applicata e riletta su production il 06/10/2026 dopo il deploy `ab44097`: 9 obiettivi corretti, tutte le altre righe e le metriche globali identiche alla copia precedente.

Correzione gare 28/10/2026: nelle schede Dashboard e nei relativi PNG, le gare con conteggio o compenso di squadra mostrano il contributo personale e il totale squadra distinti nella colonna Attuale, con obiettivo etichettato Squadra. Per Assicurazioni ottobre sono punti personali e punti squadra, non numero di polizze; bonus invariato sui 10 punti complessivi. Il motore separa `attualePersonale`, `attualeSquadra` e `attualeCompenso`: `tipo_compenso='squadra'` applica la regola sul totale squadra anche se `tipo_conteggio='individuale'` (PARTITA IVA). Mantiene perimetro, alias, pesi/punti configurati, DSL e scaglioni esistenti; non converte automaticamente il Business da pezzi a punti. Nessuna modifica DB/configurazione mensile.

La sezione Avanzamento Standard contiene anche `CAMBI PIANO`, ordinata tra `TELEFONI CB` e `FISSI`. Conta separatamente i cambi piano TIED Consumer e MOBILE Business a Legnago, senza reinserimenti; il punteggio della riga coincide con i pezzi (1 per cambio), come per i telefoni CB, anche se il catalogo Business ha punteggio zero. La metrica di catalogo e' consultabile per tutti i mesi, con obiettivo mensile configurabile da Admin, senza dedurre il target collettivo dai 15 cambi della gara individuale. Dashboard, PNG e Target leggono la stessa metrica dinamica. `database/configura_avanzamento_cambi_piano.sql` e' uno script dati additivo/idempotente, senza modifiche schema/RLS o agli obiettivi delle gare.

Dal 27/11/2026 il Day by Day conta anche il `Cambio Piano - MOBILE` Business nella riga `CAMBIO PIANO EASY PAY`. La regola Customer Base accetta le offerte TIED senza UNTIED, come prima, oppure il nome esatto del cambio Mobile nel cluster Business. Ogni contratto idoneo di Legnago aggiunge un pezzo nel giorno di firma, anche quando si ricalcolano giorni precedenti. I reinserimenti restano esclusi. La Dashboard, il monitor e il report giornaliero Target leggono la stessa riga. Configurazione applicata in produzione tramite `database/configura_cambi_piano_business_day_by_day.sql`.

### Conteggio FISSI nell’Avanzamento Standard (08/10/2026)

La riga FISSI include Consumer e Business di Legnago e Cerea, escludendo i KO. La correzione31/10 (vedi Reinserimento contratti) include anche i reinserimenti Fisso finalizzati. I non-FTTC contano nel mese di `data_contratto` con stato `Da completare`, `In Attivazione` o `Attivo`; I Fissi ancora `da_controllare`, senza riga post-vendita, contano come pendenti nel mese di firma: il trigger crea il controllo solo dopo la verifica. Un errore di lettura dei controlli deve bloccare il caricamento, mai essere interpretato come assenza di record. Gli FTTC contano solo se `Attivo`, nel mese di `data_attivazione`, anche per contratti di mesi precedenti. Tecnologia non compilata segue il ramo non-FTTC. Pezzi e punteggio mantengono rispettivamente conteggio e somma `punteggio_gara_totale`; obiettivo/andamento usano i punti. Il motore condiviso applica la stessa regola a Dashboard, PNG e Target e include gli operatori canonici attivi con Fissi a Cerea. Gli altri avanzamenti e il Day by Day restano solo Legnago. Regola globale di calcolo, senza modifiche a metriche/obiettivi o schema DB.

### Fissi nell’Extra Gara P.IVA (30/11/2026)

L’Extra Gara P.IVA riusa le condizioni dei FISSI Standard per il ciclo del contratto. I non FTTC valgono nel mese di firma se ancora da verificare senza controllo, Da completare, In Attivazione o Attivo. I KO sono esclusi. Gli FTTC valgono solo se Attivi e nel mese di attivazione. Prima della verifica il motore può riconoscere un FTTC da `vendita_contratti.tecnologia_fisso`, anche con Professional Box. Lo storico senza tecnologia segue il ramo non FTTC.

La metrica Extra applica il proprio perimetro Business di Legnago e somma i punti extra memorizzati sul contratto, includendo i soli reinserimenti Fisso finalizzati. Stessa regola per soglia personale dei 10 punti, Dashboard, PNG, Target e monitor. Il dettaglio FISSI P.IVA e le soglie personali a pezzi conservano i propri criteri. La migrazione della sola proiezione TV `20261130081451_monitor_fisso_extra_piva.sql` trasporta la famiglia FTTC nel blocco preesistente `post.fisso` anche quando il controllo non è ancora presente.

### Luce & Gas nell’Avanzamento P.IVA (22/10/2026)

Le righe LUCE & GAS P.IVA ed EXTRA GARA P.IVA escludono Energia sia in stato `Rifiutato` sia `Annullato`. Gli altri stati e l’assenza del controllo post-vendita continuano a contare. Il motore condiviso applica il filtro a pezzi e punti in Dashboard, PNG e Target. La riga Luce & Gas Standard conserva il filtro preesistente (solo `Rifiutato` escluso). Nessuna modifica DB, al catalogo o agli obiettivi.

### Attivazione W3 Protetti nell’Avanzamento P.IVA (27/11/2026)

In Controllo Allarmi il passaggio a OK apre un calendario senza data precompilata. Conferma OK salva stato e data effettiva nella stessa scrittura, con controllo della versione della riga. La tabella mostra la data salvata. In Attesa è l’etichetta di `In Attivazione`, il valore già usato per i nuovi controlli e i reinserimenti. Tornare In Attesa o passare a KO azzera la data. Il vincolo in `post_vendita_controllo_allarmi` richiede una data civile finita solo con OK.

W3 Protetti P.IVA ed Extra Gara P.IVA attribuiscono pezzi e punti extra Business di Legnago al mese di `data_attivazione`, inclusi gli allarmi firmati in altri mesi. I punti vengono dallo snapshot del contratto. Sono esclusi reinserimenti e OK senza data. Dashboard, PNG, Target e monitor usano la stessa regola. Standard, Day by Day e le righe delle singole Gare Individuali conservano i propri conteggi per data contratto. Il requisito di accesso Extra Gara P.IVA segue il mese di attivazione. La migrazione additiva precede il deploy, poi i soli OK preesistenti senza data tornano In Attesa per la ricompilazione. Le verifiche dei contratti restano registrate.

### Conteggio Netto Luce & Gas (26/10/2026)

Nell’Avanzamento Standard, la riga Luce & Gas aggiunge dopo Eccedenza il testo nero normale `Conteggio Netto: N` e la data/ora Europe/Rome dell’ultimo aggiornamento CSV registrato. Il netto conta un pezzo per contratto Energia del mese di firma UTC, Consumer/Business di Legnago, senza reinserimenti e con operatore canonico attivo: serve uno stato post-vendita non vuoto, diverso da trattino/`—`/`Annullato`/`Rifiutato` (trim e confronto senza distinzione maiuscole). Gli altri stati, anche manuali, sono ammessi. Il valore è calcolato dal motore condiviso; annotazione solo Dashboard e relativo PNG, senza alterare pezzi/punteggio/obiettivo/andamento esistenti o Avanzamento P.IVA. La data è il massimo globale di `post_vendita_controllo_lg.ultimo_csv_upload_at`, anche se riguarda un altro mese o stato escluso; nessun fallback su `updated_at`. Senza CSV mostra `non disponibile`. Errori di lettura bloccanti. Nessuna nuova metrica, obiettivo o modifica DB.

Il popup info del Conteggio Netto mostra soltanto un elenco di esiti e relativi conteggi (es. `In lavorazione: 10`), aggregando tutti i contratti Energia nel medesimo perimetro, compresi Annullato/Rifiutato e assenti dal netto. Una riga per esito, senza distinzione maiuscole; per stato vuoto/trattino confronta `data_contratto` (Data Inserimento mostrata in Controllo L&G, fallback `created_at`) con l’ultimo CSV globale: successivo = `Da verificare`, precedente o uguale = `Contratto non trovato`. Senza timestamp affidabili/CSV usa `Da verificare`. Etichette derivate nel popup, nessuna scrittura degli stati. Nessun dettaglio contratto o cliente nel popup; il caricamento mensile non richiede il join anagrafica o PC/POD per questo riepilogo. Nomi esito sempre escaped. Colonna annotazione priva di sfondo grigio, bordi o separatori; intestazione sezione limitata alle colonne originali.

### Self-check di fine task

Prima di dichiarare un task concluso:
1. Cosa ho toccato? (codice, schema, path, regola, dipendenza)
2. Riconosco la categoria nella tabella sopra?
3. Apro i file pertinenti e aggiorno
4. Cito brevemente nel report all'utente quali doc ho aggiornato

---

## Collaborazione AI (aggiornata 2026-07-25)

**Codex è l'assistente principale per tutto lo sviluppo**: analisi, fix, nuovi moduli, Netlify functions, migration DB, refactor e documentazione. Claude Code ha realizzato gran parte dello storico e può essere usato occasionalmente dall'utente; la Claude API resta attiva per l'OCR PDA fino alla futura migrazione a OpenAI.

Le regole seguenti valgono per qualunque assistant lavori sul repository:

1. **Fonti di verità condivise**: `README.md` (utente-facing) + `AGENTS.md` (questo file) + `CLAUDE.md` (compatibilità storica) + `database/README.md` (schema). Ogni modifica va riflessa nei file pertinenti **nella stessa sessione** in cui si tocca il codice. La tabella "trigger → cosa aggiornare" sopra è l'oracolo condiviso.
2. **Nessuna azione irreversibile senza conferma esplicita dell'utente**: no `git push --force`, no DROP tabelle/colonne, no `rm -rf` fuori dallo scratchpad, no revoca policy RLS, no cambio env var Netlify. Se una modifica DB rompe potenzialmente il CC prod (vedi lista tabelle condivise in "Roadmap & boundaries") → **bloccarsi e chiedere prima**.
3. **Push su GitHub solo quando l'utente lo dice**: si può preparare un commit locale, ma `git push origin main` va lanciato solo su richiesta esplicita ("push", "carica su github", "manda in produzione"). Netlify fa deploy automatico al push, quindi ogni push è un deploy production su `mirox-crm.it`.
   Per registrare i soli esiti di un rilascio gia pubblicato/verificato, un commit
   esclusivamente documentale puo usare `[skip netlify] [skip ci]`: evita un nuovo
   deploy a consumo. Il push runtime deve essere gia concluso separatamente;
   non aggiungere questi marcatori a codice/config/asset o a un push che deve
   ancora pubblicarli. Annotare lo SHA runtime online distinto dal commit docs.
   Una correzione esclusivamente QA in tests/ o scripts/check-*, dopo che il
   runtime e stato pubblicato, puo usare il solo `[skip netlify]` mantenendo
   attiva la CI. Verificare che nessun file distribuito o usato dalla build sia
   cambiato; non usare `[skip ci]` su una correzione dei test.
4. **Un commit = un cambio coerente**: messaggio in italiano, primo verbo all'imperativo (`fix(...)`, `feat(...)`, `docs(...)`, `refactor(...)`, `chore(...)`). Corpo opzionale con contesto se non ovvio e firma `Co-Authored-By` dell'assistant che ha scritto il cambio.
5. **Prima di iniziare, leggere gli ultimi commit**: `git log --oneline -20` mostra cosa ha fatto l'altro. Se un commit recente tocca la stessa area del task che stai per fare, allineati con lo stato attuale invece di sovrascriverlo.
6. **Convenzioni tecniche identiche**: no emoji in HTML/JS visibili (vedi sezione dedicata), niente `alert()`/`confirm()` nativi (usare `MiroxUI.*`), niente `fetch()` diretto verso Netlify functions (usare `MiroxApi.fetch()`), niente `db.storage.from().upload()` dal client (solo via Netlify function). Vedi sezione "Convenzioni" per l'elenco completo.
7. **Note operative consapevoli**: prima di "correggere" qualcosa che sembra sbagliato, controllare la sezione "Note operative consapevoli" — molte scelte apparentemente inconsistenti sono volute (es. cluster `Turista`, catalogo Reload dismesso, file SQL parziali).
8. **In caso di conflitto**: se una convenzione, un pattern o un vincolo non è documentato qui e la tua modifica lo richiederebbe, **prima documentalo** in `AGENTS.md` (sezione appropriata) e poi implementalo. Non lasciare tribal knowledge nel codice.

L'utente può chiedere in qualsiasi momento cosa è stato fatto in una sessione: la risposta si costruisce da `git log --author=...`, diff dei commit e documentazione aggiornata.

---

## Nuovo flusso Fisso —17/11/2026, pubblicato e DB applicato

Tecnologia dettagliata unica sul contratto (`tecnologia_fisso`), distinta dai riferimenti di catalogo e dagli snapshot economici, conservati per non alterare punteggi e regole Day/Gare. Consumer: FTTC 100/200, FWA Outdoor/Indoor/Voce, FTTH Aree Bianche e FTTH OF-FWCOP. Business: stesse sei voci senza FWA Voce; popup esplicito Si/No Professional Box (FRITZ!Box) ad ogni passaggio del Fisso Business nell'upload, nessun No predefinito o dedotto dall'OCR. Si aggiunge il suffisso ` - Professional Box` a qualunque tecnologia scelta; scelta salvata in `professional_box`. I nuovi inserimenti riusano le offerte/punteggi di catalogo esistenti: pacchetto Business fonte Fritz Box (FTTH per le famiglie cablate, FWA per wireless), famiglia ordinaria altrimenti; FWA Indoor Business ordinario riusa FWA Outdoor Business. Non creare offerte o punteggi nuovi per le sole varianti di dettaglio. Lo storico mantiene sempre tutti i componenti/ID/snapshot economici precedenti.

OCR: Internet 100/200 (anche Professional) distingue FTTC; Super Internet Casa/Professional 5G distingue Indoor solo con modulo di cessione credito del modem compilato, Outdoor solo dopo lettura completa senza quel modulo. La parola modem/antenna da sola non basta. Voce Casa solo Consumer. Super Fibra (anche Professional/2,5 Giga) diventa FTTH OF-FWCOP; suffisso offerta su Aree Bianche diventa FTTH Aree Bianche. File comuni/vie/civici e distinzione FiberCop/OF non usati. Professional Box resta scelta umana anche se la PDA contiene inVista/una tantum. Letture incerte richiedono correzione nella sola Verifica, senza inventare dati.

Rettifica UI17/11: nell'upload la tecnologia e un input readonly alimentato dalla PDA, senza scelta manuale; la sola domanda relativa alla tecnologia e Professional Box Si/No per Business. Correzione tecnologia disponibile nella sola Verifica Contratti. Se la lettura iniziale non determina una tecnologia, l'upload non puo proseguire con una scelta inventata: ripetere la lettura della PDA. Nessuna modifica DB/storico per questa rettifica.

Quattro dati nella Verifica: codice cliente PDA per contratto (`codice_cliente_fisso`, non un codice arbitrario fra piu anagrafici), tecnologia completa, codice contratto PDA gia esistente/modificabile e POS sempre9001415852 (`codice_pos_fisso`, distinto dal rivenditore che conserva il negozio storico). Controllo Fissi mantiene soltanto Riepilogo/esiti/chat e campi facoltativi; quattro dati readonly, nessun tab Da completare o pulsante Compilazione Completata. Nuove conferme complete creano direttamente In Attivazione; non spostare stati/attivazioni/KO storici. La famiglia `post_vendita_controllo_fissi.tecnologia` conserva i valori legacy per compatibilita report/CSV/client precedenti; il riepilogo e i suoi filtri mostrano la tecnologia completa dal join del contratto. Un vecchio Da completare rimane nel riepilogo con filtro dedicato.

Core `js/fisso-core.js`, widget `js/fisso-ui.js`, migration sorgente `20261117072319_flusso_fisso_verifica.sql`; sole colonne/trigger Vendita, nessun cambiamento CC/anagrafica/RLS/cataloghi. Piano storico `scripts/backfill-fisso.js` read-only: documenti del contratto, codice PDA prima delle famiglie, dati legacy espliciti come fallback; dati e PDF solo in `.backup-private/fisso-20261117/`. Applicazione successiva transazionale/CAS, preserva verifiche/notifiche, punti e stati. Regole approvate dal proprietario e pubblicate su richiesta17/11. Migration applicata/riletta production come20261117074610. Storico406Fissi:393tecnologie,6ProfessionalBox,374codici contratto univoci aggiunti, POS/cliente406;13tecnologie senza fonte sufficiente e8codici duplicati conservati senza assegnazione. Preflight rollback e commit con guardie:2875contratti/388controlli, stati/punti/date/chat e13tabelle estranee identici; rilettura indipendente0differenze estranee.828test/build, SQL PGlite0.5.13 e DOM Node reali verdi;79moduli modem ricontrollati senza differenze. Advisor nessun nuovo rilievo, rimosso il warning search_path della funzione aggiornata. Prove private/CSV21casi in .backup-private/fisso-20261117/. Pubblicato17/11 con `f723b79`: CI44058306234 LinuxNode22/Windows verde,828test; Netlify6afc21f116a31809fa4f3f3f online. Verificati via HTTP12asset, HTML/script/stili/PrettyURL e3API401 senza JWT. Nessuna ulteriore applicazione dello storico richiesta.

Correzione17/11 dopo collaudo: ogni cambio automatico dell'offerta Fisso in `syncFixedOffer` deve rigenerare le opzioni dal pivot, perche assegnare il valore del select non emette change. Vale per primo OCR, cluster e Professional Box; preservare soltanto una scelta ancora ammessa, azzerare quelle incompatibili, non assegnare un'opzione arbitraria. Risolve Opzione visibile ma vuota e blocco «Seleziona una opzione» su FWA Indoor. Catalogo/punti e DB/storico invariati; test regressione e DOM Node aggiornati/verdi, suite829/829 e build verdi in copia isolata. Pubblicato17/11 con `7161506`: CI44117849495 LinuxNode22/Windows verde,829test; Netlify6afc76710f27189c6728439e online. HTTP12asset/HTML/script/stili/PrettyURL e3API401 verificati; nessun DB/storico modificato.

## Note contratto —16/11/2026, pubblicate

Verifica Contratti, ogni categoria e contratto nuovo o preesistente, in attesa o
verificato: campo Aggiungi nota e storico con autore/data Europe/Rome. Annotazioni
interne per singolo contratto, distinte da note_controllo (esito verifica) e note
della pratica/condivisione anagrafica. Testo facoltativo finché non si salva;
Salva nota richiede testo non vuoto, massimo4000caratteri. Le note salvate si
aggiungono allo storico senza sovrascrivere quelle precedenti; autore dal login
fresco e timestamp DB. Note già registrate non modificabili/eliminabili dalla UI.
Bozza per autore/contratto conservata in sessionStorage, retry UUID idempotente;
errori mantengono il testo e non confermano un salvataggio incerto. Salvataggio
indipendente dai dati del contratto, senza approvazione/riapertura/riesame,
punteggi, notifiche o modifiche all’anagrafica. Stessa ACL Verifica Contratti per
lettura e aggiunta via action get_note_contratto/add_nota_contratto della Function
gestisci-vendita-contratto. Nessuna assegnazione agli account o accesso Segnalazioni.
Registro dedicato vendita_note_contratto RLS/service-only SELECT/INSERT, FK al
contratto con cascata sulla cancellazione definitiva e autore con nome snapshot.
Nessun backfill: i vecchi contratti partono con storico vuoto; nessun filtro di
periodo/stato/categoria o join con la pratica. Paginazione per cursore stabile.
Core condiviso `js/contratto-note-core.js`, widget `js/verifica-note-contratto.js`
e backend `_lib/contract-notes.js`; nessuna dipendenza/env/cron nuova. Migration
sorgente `20261116163541_note_contratto.sql`, applicata/riletta production16/11
come `20261116172228`. Bozza distinta per autore/contratto; durante l’invio blocca temporaneamente
gli altri controlli e la chiusura del dettaglio, poi ripristina i disabled precedenti.
La digitazione delle note non marca sporchi i dati PDA o anagrafici. Verifiche:
82test mirati, suite820/820/build in copia isolata e SQL PGlite0.5.13 verdi
(RLS/grant, append-only, FK/cursore/indice/cascata/rollback). Nessun browser,
pratica reale o scrittura ai dati preesistenti. Registro vuoto/grant/RLS corretti;
impronte2873contratti/5850documenti/9541anagrafiche/609segnalazioni, profili/ACL,
bucket/oggetti e colonne/policy/grant/trigger/funzioni precedenti identiche.
Advisor warning/errori invariati; INFO RLS senza policy41vs40 atteso per registro
service-only. Prove private release-note-contratto-20261116. Pubblicato16/11 con
`7f82817`, CI43918435703 LinuxNode22/Windows verde820test e Netlify
6afb3cd2ab03ad8934215024 online;10asset/HTML/script/stili/PrettyURL e2API401
verificati. Data API200 e lettura storico/cursore su contratti preesistenti
in attesa e verificati riuscite senza inserire note reali.

## Segnalazioni da Customer Base —22/11/2026

In Verifica Contratti, anche nei Verificati, Customer Base usa lo stesso pulsante Apri segnalazione di Mobile. I soli motivi sono Reload Forever (ASK - Normalizzazione, note facoltative) e Altro (Interna negozio, note obbligatorie). L'apertura dipende dall'ACL Verifica Contratti e dalla categoria persistita, indipendentemente dal flag Reload Forever. La Function richiede corrispondenza tra categoria canonica e snapshot, crea in Da gestire dopo la copia degli allegati, riusa le RPC e conserva la gestione dei retry. La cache Customer Base ha una chiave separata. L'apertura non cambia i flag del contratto e non invia richieste ASK.

## Segnalazioni da Fisso —18/11/2026, pubblicate

Su richiesta il tasto Apri segnalazione di Verifica Contratti si estende anche a Fisso Consumer/Business, inclusi i Verificati, con sole Professional Cloud e Altro. Nessuna Reload nel Fisso; stessa ACL Verifica fresca, indipendente dall'accesso alla pagina Segnalazioni e dalle spunte opzioni. Professional Cloud crea ASK/Normalizzazione, Altro Interna negozio con note obbligatorie; note facoltative su Cloud, limite4000. Stessa conferma Si/No, spinner/blocco chiusura e doppi clic, copia completa degli allegati del solo contratto, successo e permanenza sul dettaglio. Categoria e motivi validati server-side contro categoria canonica e snapshot persistiti, mai dal payload. Nelle note riferimento Contratto Fisso, dati cliente e scelta/note. Riutilizzare endpoint/core/widget/registro/RPC con nomi mobile per compatibilita: il registro e le RPC gia generici non richiedono DDL. Cache/richieste browser Fisso separate da Mobile, preservando le chiavi Mobile esistenti. Nessun invio ASK/email, disattivazione servizi o modifica ai contratti.845/845test e build in copia isolata verdi; Fisso API/copie/retry/categoria forgiata/Reload vietata, popup/caricamento/permanenza/cache e DOM Node verificati senza dati reali o browser. README/CLAUDE/databaseREADME/Permessi/promemoria aggiornati, nessuna query o scrittura production. Pubblicato18/11 con `9f23b10`: CI44278001931 LinuxNode22/Windows verde,845test; Netlify6afd725beb82b62cc8e43052 online. HTTP14asset/HTML/script/stili/PrettyURL e4API401 verificati.

## Segnalazioni da Mobile —14/11/2026, pubblicate

Solo categoria canonica Mobile (Consumer/Business), dettaglio Verifica Contratti
anche Verificati: Apri segnalazione. Rettifica16/11 confermata dal proprietario:
per questa sola apertura basta l'ACL Verifica Contratti, riletta server-side.
La pagina Segnalazioni e le relative letture/gestioni restano riservate alla sua
ACL separata; nessuna assegnazione o modifica delle ACL degli account (Elon incluso).
Correzione16/11 pubblicata con `c600aea`: CI43860963052 LinuxNode22/Windows
verde808test, Netlify6afaed8a998ac89aa51b21ef online;8asset/HTML/script/stili/
PrettyURL e2API401 verificati. Condizione HTML pubblicata valutata con ACL effettive
di Elon: pulsante visibile e pagina Segnalazioni negata; profilo/ACL/versione1
identici nella rilettura.95test mirati e suite808/808/build verdi, nessun browser,
pratica reale o scrittura DB.
Motivi esatti Reload Forever/Professional Cloud/Altro, note facoltative sui primi
due e obbligatorie non vuote su Altro (massimo4000caratteri). Le prime due creano
ASK/tipo Normalizzazione, Altro Interna negozio/tipoNULL. Non dipende dalla spunta
dell’opzione né cambia presenza/gestione/stato del contratto. Modifiche del dettaglio
da salvare prima. Conferma e popup Sì/No; No conserva i dati senza scritture.
Dopo Sì popup originale occupato/spinner, chiusura/doppi clic bloccati; successo
soltanto dopo tutti gli allegati e INSERT. Rettifica14/11 richiesta dopo il primo
rilascio, pubblicata: conferma di successo e chiusura del solo popup di
inserimento; pagina e dettaglio del contratto restano aperti con dati e posizione
conservati, senza navigazione o apertura di altre pagine. Il deep-link numerico
`?segnalazione_id=` resta supportato per collegamenti espliciti a Segnalazioni.
Nessun invio ASK/email o disattivazione. Rettifica pubblicata con `b3782b5`,
CI43583316045 LinuxNode22/Windows verde806test, Netlify6af831979840bd93a5c6bde4
online;8asset/HTML/script/stili/PrettyURL e2API401 verificati. Nessuna nuova
migration o scrittura DB;79test mirati e suite806/806/build verdi in copia isolata.

Function `apri-segnalazione-mobile.js`: JWT/ACL fresche, autore da profilo,
identità/recapiti/indirizzo/codici cliente/riferimenti dal contratto persistito;
scelta e note in dettagli_segnalazione insieme ai dati aggiuntivi del cliente.
Tutti i documenti legati esattamente al contratto vengono copiati server-side
da contratti-vendita in segnalazioni-files, senza limite artificiale2/3 e senza
toccare originali. Identificatore documento nel nome evita omonimie. Controlli
categoria, relazione documenti, versione contratto e impronta delle fonti prima
e dopo la copia; errori di lettura bloccanti. `js/segnalazione-mobile-core.js`
condivide scelte/validazione, `js/verifica-segnalazione-mobile.js` gestisce il popup.

Migration sorgente `20261114090437_segnalazioni_mobile.sql`, applicata/riletta
production14/11 come `20261114092756`:
nuovo registro `segnalazioni_mobile_richieste`, RLS/server-only SELECT/INSERT/UPDATE,
RPC INVOKER prepara/completa soltanto service_role. Prenota ID dalla sequenza
esistente (possibili salti), UUID/hash/autore e lease2min impediscono duplicati
concorrenti; INSERT Segnalazioni e completamento sono atomici dopo verifica di
tutte le copie. Nessuna colonna/policy/trigger/grant di tabelle esistenti modificata.
Richieste sospese e copie parziali restano riservate per il retry; nessuna pratica
incompleta nella coda. Payload pendente in sessionStorage per autore/contratto e
in memoria, rimosso al successo; esito incerto riprende lo stesso UUID e valori.
Registro vuoto e grant/RLS/RPC corretti; impronte di2864contratti,5832documenti,
9540anagrafiche,9profili,606segnalazioni, bucket/oggetti e schema/policy/grant/trigger/
funzioni preesistenti identiche. Sequenza624invariata; advisor warning/errori invariati,
solo INFO atteso sul nuovo registro RLS senza policy. Nessuna pratica reale nei test.
Pubblicato14/11 con `8f14a4d`, conservato nel rilascio `64b9f4b`: CI43580960766
LinuxNode22/Windows verde806test, Netlify6af82a7628daa9146dbdef1f online.
Verificati8asset/HTML/script/stili/PrettyURL e2API401 senza JWT.

## Compilatore Malpractis —13/11/2026, pubblicato

Applicazioni → `moduli/compilatore_malpractis.html`, stile Disdette, ricerca CRM obbligatoria prima dei dati. Prefill modificabile dei soli intestatario/CF-PIVA/cellulare/email disponibili; manuale solo dopo ricerca riuscita vuota. Errori bloccanti, risposte obsolete scartate, cambio anagrafica azzera dati/download. Una domanda per campo; per le problematiche una sola selezione radio dall’elenco della colonna scelta; i due TIM/Telecom Italia sono distinti per conferma esplicita del proprietario. Domande per stato linea, un solo motivo obbligatorio, nessuna voce dell’altra colonna, cambio linea azzera la selezione, operatore, conoscenza WINDTRE (Sì/No/Non noto), descrizione, appuntamenti e data. Soli appuntamenti facoltativi se non concordati, data corrente Rome modificabile, firma manuale e identità da allegare all’invio.

`js/malpractis-core.js` condivide domande/validazione browser-server; pagina in `js/compilatore-malpractis.js` e `css/compilatore-malpractis.css`. `gestisci-malpractis.js` GET ricerca limitata senza scritture in anagrafica, POST genera PDF originale ASK03/2020 da `_templates/malpractis/` tramite `_lib/pdf-malpractis.js`; KONA TECH SRL/9001415852 fissi server-side. PDF archiviato privatamente/no-store, storico e duplicazione via Function, nessuna email/invio ASK, firma vuota. Overflow rifiutato senza tagliare testo. `requireAuth` con endpoint censito e ACL fresche prima di ricerca/generazione; nessuna nuova dipendenza/env/cron. Il template va incluso in `netlify.toml`.

Catalogo locale20pagine: migration `20261113101731_compilatore_malpractis.sql` aggiunge soltanto `mirox_pagine.compilatore_malpractis`, idempotente e bloccante su conflitto. Nessun seed/UPDATE ACL, storico, policy, RPC o tabelle CC/anagrafica. Admin ammessi, operatori solo dopo assegnazione esplicita da Admin. Migration applicata/riletta production13/11 come20261113102548 su richiesta di push di tutto:19righe catalogo precedenti e9ACL identiche per hash, nuova pagina corretta. Pubblicato13/11 con `637643a`, CI `43409260251` Linux/Windows verde (775test) e Netlify `6af6e630ffdc19707b029587` online. Verifica HTTP di12risorse, script/stili inline, PrettyURL e4API401 senza JWT riuscita.

Estensione13/11 richiesta dal proprietario: scheda Storico Malpractis (data/cliente/CF-PIVA/numero/linea), Visualizza PDF via signed URL300s, Duplica dati recupera snapshot e ricerca obbligatoria; copia solo dopo selezione della stessa anagrafica, altri clienti/vuoto partono senza snapshot. Retry identificati da UUID/hash dati e autore login server, senza duplicati; upload rimosso se INSERT fallisce. Migration `20261113111030_malpractis_storico.sql` crea solo `malpractis_generati` RLS/server-only (SELECT/INSERT service_role, niente grant browser) e bucket privato `malpractis-files` PDF5MiB, nessuna policy Storage browser o modifica a CC/anagrafica. Listing senza snapshot/path; tutte le azioni richiedono ACL Malpractis fresca. Nessun backfill dei PDF precedenti allo storico. Migrazione applicata/riletta production20261113111917: registro vuoto, grant/RLS corretti; colonne/policy/bucket precedenti/profili identici per hash,9534anagrafiche/55disdette conservati. Estensione pubblicata13/11 con `231faa7`: CI43416294398 LinuxNode22/Windows verde,781test; Netlify6af6f284f1efdb59ac981d4d online. Verificati12asset/HTML/script/stili/PrettyURL e4API401 senza JWT.

## Riscontro Mobile in attesa e codici cliente —13/11/2026

Su richiesta del proprietario: perimetro esatto dei26contratti Mobile ancora
`da_controllare`, senza filtri periodo/negozio. PDA rilette (25testuali e1scansione
verificata visivamente): nessuna Reload Exchange/Forever/Professional Cloud attiva.
Solo se presenti, Forever e Cloud avrebbero gestione Richiedi disattivazione,
senza inventare una risposta né disattivare servizi. Azzerati26override manuali
(22Da confermare/4Da verificare), tutti ora In attesa; nessun contratto approvato
o riaperto. Inserite4forme esatte dei codici cliente con punto lette dalla PDA;
forme precedenti e registro esistente conservati, nessuna deduzione di equivalenza.
Transazione con perimetro/versioni/updated_at attesi, backup privato e confronto
integrale prima/dopo: contratti/allegati/codici precedenti identici. Nessun nuovo
schema/RLS/CC/anagrafica, verifica automatica o invio. MCP conferme scadute anche
dopo OK esplicito; eseguito tramite psql/pooler IPv4 verificato/TLS verify-full.
Prove soltanto `.backup-private/mobile-in-attesa-20261113/` ignorata.
Verifica Contratti mostra Codice cliente WindTre nei Dati cliente, in sola lettura
anche nei Verificati, tutti i codici del registro anagrafico senza perdere punti
lettere/zeri e con escape HTML. Lettura via nuova action `get_codici_cliente` su
`gestisci-vendita-contratto`, ACL dedicata Verifica Contratti e service role;
nessun grant browser al registro. Registro vuoto=Non disponibile, errore di lettura
o risposta malformata blocca il dettaglio. UI/API pubblicati;
785/785test e build verdi,40mirati e SQL PGlite con rollback verdi. Pubblicato13/11 con `18d71f6`: CI43447547729 LinuxNode22/Windows verde,785test; Netlify6af7251873130dbaa4ce7858 online. Verificati6asset/HTML/script/stili/PrettyURL e action get_codici_cliente401 senza JWT. Nessuna nuova scrittura DB nel push.

Centratura CF/P.IVA corretta13/11: ciascun carattere usa il punto medio dei separatori reali del modello e metà della propria larghezza tipografica; tutte16celle allineate, senza deriva progressiva. Nuovi PDF marcati ask-03-2020-v3; quelli già archiviati restano immutabili, da rigenerare con Duplica dati. Solo rendering PDF: invariati dati, firma, scelte, archivio/ACL e DB.

Rettifica ragione sociale13/11: il rivenditore fisso è KONA TECH SRL in UI e PDF nuovi (versione rendering v4). Codice9001415852 e dati del cliente invariati; vecchi PDF immutabili, rigenerazione tramite Duplica dati.

## Gestione Reload Forever —13/11/2026, pubblicata

Mobile/Customer Base: Reload Forever presente nella PDA apre la scelta Mantieni
attiva / Richiedi disattivazione. Presenza e intenzione sono dati distinti;
la disattivazione effettiva resta sul portale WindTre. La gestione non viene
ricavata dall’OCR né presunta alla chiusura del popup. Ogni cambio di spunta o
scelta già registrata richiede conferma, con annullamento e risposte tardive
protetti. Scelta per contratto, conservata in bozze/carrello e visibile/modificabile
nel dettaglio Verifica Contratti. Nuovo `vendita_contratti.reload_forever_gestione`
nullable, valori Mantieni attiva/Richiedi disattivazione solo con Reload Forever
attiva e categoria Mobile/Customer Base; storico NULL senza backfill. Upload nuovo
richiede la decisione se attiva; salvataggi legacy senza gestione non la inventano.
Nessuna estensione delle notifiche email/WhatsApp, né cambi a Professional Cloud,
Smartphone Reload o Reload Exchange. Migration sorgente20261113100628 applicata
production20261113101528:2860righe preesistenti/RLS/grant/trigger/vincoli
precedenti identici per impronta e advisor invariati. Build e767/767test verdi
in copia isolata; SQL PGlite0.5.13 verde. Nessun browser/provider AI/email o
pratica reale. Pubblicato13/11 con `637643a`, CI `43409260251` Linux/Windows verde (775test) e Netlify `6af6e630ffdc19707b029587` online. Verifica HTTP di12risorse, script/stili inline, PrettyURL e4API401 senza JWT riuscita.

## Documento di riconoscimento nell’upload (09/11/2026)

Il popup «Lettura in corso» usa lo spinner condiviso MiroxUI per la sola richiesta di lettura. Si chiude prima dell’esito o quando la selezione viene invalidata. Le risposte obsolete non chiudono il popup della lettura successiva.

Lo step Documenti usa un campo PDF con lettura automatica del solo barcode (checksum del CF, rotazioni, due scale e ritagli in caso di mancata lettura). Consumer confronta il CF dell’intestatario, Business quello personale del delegato della PDA WindTre. Il Nome referente Business non viene precompilato o sovrascritto dall’OCR. Nessun controllo della scadenza o della data di firma nell’upload. Dopo avviso e OK, CF discordante/illeggibile passa all’anteprima con conferma tracciata o nuova selezione. Conferma o esito automatico aggiungono la riga e aprono il carrello appena gli allegati obbligatori sono pronti. Consumer VAR conserva cittadinanza dichiarata e permesso extra UE. La ricevuta barcode conserva JWT/ACL, firma, autore, file/hash e fonti PDA. Il verificatore successivo mantiene i propri controlli e non usa una ricevuta barcode come attestazione della scadenza. [Guida](docs/IDENTITA_UPLOAD_2026-10-28.md).

## Convenzione UI — Niente emoji (regola permanente)

**Regola assoluta**: nessuna emoji è ammessa in nessun file HTML o JS del progetto — né nelle pagine esistenti né in quelle nuove. Questo vale per:
- Testo visibile all'utente (label bottoni, titoli sezioni, intestazioni popup/modal, messaggi alert/confirm, stati empty-state)
- Testo nei `console.log` / `console.warn` / `console.error`
- Attributi HTML (`title`, `placeholder`, `aria-label`, ecc.)
- Commenti inline nel codice visibile (non quelli nello `<script>`)

Sostituire sempre con testo descrittivo (es. `🔄 Aggiorna` → `Aggiorna`, `⚠ Attenzione:` → `Attenzione:`, `✓ Conferma` → `Conferma`).

---

## Roadmap & boundaries (LEGGERE PRIMA DI MODIFICARE)

- **Vendita / Post-Vendita** = focus storico, completato in larga parte
- **Call Center integrato** = a partire dal 2026-06-20 le pagine CC sono integrate in `moduli/call-center/` (Fase 1: mount UI). Lo storico CC condivide il project Supabase; il pannello del 05/10/2026 conferma `mirox-crm.netlify.app` come alias del CRM attuale, quindi il vecchio deploy distinto va reidentificato
- **Integrazione CC completata nelle fasi 2–4**: `storico_cliente` esteso, backfill/auto-link di `chiamate.anagrafica_id` e convergenza Upload Contratti con `origine_pratica` automatica sono già applicati. Le eventuali estensioni successive sono nuove funzionalità, non attività arretrate.

### Monitor KPI negozio — pubblicato05/11/2026

Sprint TV richiesto il 24/11/2026, fino a tutto il 30/11 Europe/Rome.
“Chiudiamo novembre” sostituisce solo il blocco mensile con i residui per
Mobile +30, Fisso +8, Business +12 (Extra Gara P.IVA, confermato) e Luce & Gas
+5 (punti Standard). I residui usano il delta dai totali mensili effettivi
rilevati prima del rilascio, inclusi decimali e rettifiche. La proiezione
autenticata v2 consegna i quattro valori iniziali, conservati in tabella
privata e mai inseriti negli asset. La UI mostra il mensile consueto se manca
la configurazione completa o si passa al 1° dicembre, ora italiana.
Schema/grant operativi, CC, obiettivi Dashboard e frequenza letture invariati.

Rettifica TV del 28/11/2026. Mobile, Fisso e Luce & Gas
mostrano OK verde fisso. Partita IVA ha un nuovo obiettivo di due punti a
partire dal totale Extra Gara P.IVA rilevato in sola lettura il 28/11.
Il residuo si aggiorna col delta dei punti mensili correnti e conserva due
decimali; a zero o oltre il traguardo mostra OK. La base resta nella tabella
privata dello sprint. La proiezione precedente rimane compatibile con i
client v2, la correzione si spegne il 1° dicembre Europe/Rome.

Revisione richiesta18/11 per ridurre quasi a zero Netlify: nuova postazione
legge una RPC Supabase dedicata con la credenziale dispositivo esistente;
nessun utente operativo, service_role o segreto nel browser. La RPC pubblica
INVOKER delega a codice DEFINER in schema privato, con controllo esplicito
della credenziale256bit e dello stato/negozio ad ogni lettura: autenticazione
di dispositivo, non `auth.uid()` o user_metadata. Nessun accesso diretto alle
tabelle per anon/authenticated. La proiezione contiene soltanto campi tecnici
in allowlist; il servizio locale pseudonimizza gli ID contratto prima del browser.
I calcoli usano il core Dashboard nel browser e possono aggiornarsi tramite
manifest web, mai eseguendo download remoti nel processo Node/SYSTEM. Un
fingerprint MVCC verifica le modifiche senza scrivere nelle sorgenti; un hash
della proiezione evita trasferimenti per modifiche estranee. Nessun trigger,
record, RLS o regola delle tabelle sorgenti viene cambiato. Predisporre/verificare la migration in locale;
applicazione production, push e installazione del nuovo helper restano distinti.
Rettifica richiesta19/11, pubblicata: intervallo dati30s,
prima lettura immediata e richieste sequenziali. Avviso45s/obsoleto90s, usando
verificato_il anche a proiezione invariata; latenza/revoca al controllo successivo
(fino a circa30–31s più rete/elaborazione).90%letture Supabase in meno rispetto
a3s. Modifica nativa: richiede nuovo ZIP/reinstallazione, mai aggiornare il codice
Node/SYSTEM tramite manifest web. Nessuna migration o modifica ai dati.51test
monitor/build verdi, incluso timer virtuale30s/lettura lenta/stop e confini avvisi; suite completa874/874verde
in copia pulita prima del push. Runtime2827530 pubblicato, CI44529659573
Linux/Windows verde; Netlify6afef39570837fbda0636185 online. HTTP12asset/
ZIP25file/SHA/PrettyURL/API401–403/preflight RPC e intervallo30000ms verificati.
PC ancora3s finché non reinstallato il nuovo ZIP; nessuna nuova associazione.
Controllo pubblicato19/11: postazione attiva,143letture dirette200fra13:49:07
e13:56:23; Netlify monitor-kpi prima19,99/min, ultima13:47:29,0invocazioni
13:49–13:57:40Europe/Rome. Prove private release-tv-diretto-20261119; contatori
aggregati Netlify per ora non adatti a finestre inferiori all'ora, usare log puntuali.

Versione pubblicata precedente: Controllo dati3s verso Supabase, manifest Netlify15min: zero Functions Netlify
per i KPI ordinari, associazione/Admin soltanto su azione esplicita. Nessun
fallback automatico al vecchio GET Netlify in caso di errore Supabase.

Layout 09/11. Day by Day completo e compatto a sinistra, agenda del giorno a
destra con prossimo appuntamento fisso e fino a sei successivi per pagina
ogni 15 secondi. Mensile Standard/P.IVA più grande sotto, senza pezzi. Tela
logica larga 1080 px e altezza minima 1814 px. Il fit misura il contenuto,
mantiene i margini verticali e riserva il 2,5% dello schermo per lato. Solo frontend
monitor. Dati, conteggi, associazione, polling e allowlist restano invariati.

Correzione visiva09/11 dopo conferma installazione del nuovo ZIP e foto del
Samsung. `fit()` riserva il 3% in alto e il 2,5% in basso prima della
scala uniforme. Il CSS del monitor mostra l’intero logo e fonde il fondo chiaro
con quello della tela. Asset condiviso e allowlist invariati. Suite 695/695 verde,
passaggio da `42ddc96` al nuovo manifest verificato con l’updater installato e
payload della build locale. Il riscontro del margine va fatto sul TV.

Monitor pubblicato88794dd, CI42034207778LinuxNode22verde665test,
Netlify6aec817fc578cdeb2b6d097e verificato via HTTP:12asset/HTML, ZIP20file
identico per contenuti/SHA, admin401/device403senza credenziali. Solo link
Admin→monitor riscritto automaticamente PrettyURL da Netlify. Migration
production20261105131100/20261105131331 applicate su consenso esplicito.
`monitor.html`: logo originale, agenda in alto, Day completo al centro, mensile
Standard/P.IVA senza pezzi in basso. Inter4.1 locale/SIL OFL in assets/fonts;
helper Node>=22 senza npm esterni in tools/monitor-windows, ZIP allowlist dalla
build (fflate esistente). Dettagli e installazione: docs/MONITOR_NEGOZIO.md.
`admin-monitor.html` e Configurazioni Admin: codici monouso15min, elenco/revoca;
`admin-monitor` verifica JWT e profilo fresco, RPC verifica admin nuovamente.
`monitor-kpi` accetta credenziale256bit dedicata via Authorization MiroxMonitor:
nessun account profili/ACL operativo sul TV. Nuove tabelle/RPC mirox_monitor_*,
RLS e privilegi solo service_role, nessuna modifica ai DB condivisi CC.
Eccezione documentata all'Auth guard: monitor.html e' shell senza KPI pubblici;
solo helper loopback puo' leggere snapshot, nonce per processo/Host/Origin/CSP.
Segreto DPAPI LocalMachine + ACL SYSTEM/admin, taskSYSTEM all'avvio; browser
Edge kiosk InPrivate senza credenziale lunga. Riavvio servizio e watchdog della
sola finestra monitor; recupero reale Windows/TV da collaudare. Nessun numero
simulato nel runtime, snapshot in memoria/no disco, revoca verificata a ogni
lettura remota anche con cache. Poll30s/retry60s, snapshot atomico e dataRome;
90s avviso/5min obsoleto, cambio giorno nasconde vecchi dati. Core report e
loader Target condivisi, export CONTRACT_FIELDS additivo, invii Target invariati.
Day mantiene tutte le righe senza paginazione; solo successivi appuntamenti
paginati15s, prossimo fisso. Fit uniforme senza scroll, leggibilita' sulTV da
verificare. Nessuna nuova env, cronNetlify o dipendenza npm.
Fix06/11 pubblicato con42ddc96: vault.ps1 usa NullString.Value come terzo
argomento File.Replace (PowerShell converte $null in stringa vuota). Non cambiare
credenziale in memoria prima del successo DPAPI; errori archivio distinti e429
esplicito, nessun dettaglio interno/segreto al browser. scripts/check-monitor-vault.ps1
prova cifratura, scritture successive e riassociazione con dati sintetici su
Windows PowerShell; job Windows nativo completato in CI prima e dopo il push.
Pacchetto aggiornato06/11: installa-monitor.cmd richiama install.ps1 tramite
Windows PowerShell assoluta, con percorso script quotato; va avviato con tasto
destro/Esegui come amministratore. Console resta aperta e distingue errore/successo;
consente trasferimento ZIP via USB dal Mac senza comandi manuali.22file nel nuovo
ZIP (i20del rilascio05/11 restano riferimento storico), nessuna nuova dipendenza.
Recupero revisione2 incluso nel rilascio06/11: log production letti soltanto per conteggi/vincolo
confermano23505 mirox_monitor_dispositivi_token_hash_key. Il primo vault difettoso
poteva lasciare associated:false su disco pur avendo associato il token remoto;
dopo revoca non va riutilizzato. L'helper segna il rifiuto403 e rigenera/persiste
la chiave prima del POST successivo anche per pending legacy, senza cambiare DB
o RPC. Errori transitori non invalidano la chiave: retry stesso segreto conservato.
Caso riprodotto503prima/200dopo nel test host; SQL isolato conferma23505, rollback
del nuovo codice e successo solo con hash nuovo, revoca e audit conservati.
Rilascio autorizzato06/11: aggiornamenti automatici della sola pagina monitor
dopo push manuale autorizzato. Eccezione al precedente aggiornamento solo ZIP:
monitor-updates.cjs scarica manifest e soli10asset web in allowlist da origine
HTTPS gia vincolata, senza Authorization o credenziale, redirect vietati,
dimensioni/API/hash verificati; attivazione atomica in memoria e URL locali
versionati. Nessun JS scaricato eseguito da Node/SYSTEM, nessuna sovrascrittura
helper/vault/config/state.bin. Mantiene pagina precedente e rollback se la nuova
non invia heartbeat entro45s dalla prima apertura; riapertura via Assigned Access.
Controllo versione30s, nessuna programmazione push/cron nuova. Primo aggiornamento
helper da installare una volta; futuri HTML/CSS/JS nel perimetro auto, modifiche
native al servizio Windows restano installazioni esplicite. KPI: poll remoto3s,
cache server1s, lettura browser1s; avviso15s/obsoleto60s, retry fino30s. Nessuna
migration o cambio regole conteggio; carico normale28800letture/giorno se PC24h.
Debug rilascio06/11: installer transazionale con preflight di tutti gli hash prima
di fermare il task; staging privato, copia state.bin cifrato dopo stop processi
del solo monitor, swap directory/controllo HTTP e ripristino cartella/task se
l'avvio fallisce. Mai alterare stato cifrato o processi Node/Edge estranei. CI
Windows reale verifica DPAPI/SYSTEM, installazione/aggiornamento e rollback con
origine staging fittizia, senza DB o credenziali reali. Supervisor recupera anche
errori stderr nativi. Heartbeat distingue attesa dati da errore rendering;
rollback anche dopo prima conferma e per viewer bloccato sulla versione vecchia.
Agenda ogni15s di tempo reale, indipendente dal numero di poll.
Payload web pubblicati come <nome>.bin per evitare riscritture HTML/PrettyURL
di Netlify; il loopback conserva URL e MIME originali dopo verifica dei byte.
Codice42ddc96 online06/11, Netlify6aee57bbf9012b875feb1a2e:10payload/ZIP22file e SHA verificati, APIadmin401/device403anonime, updater reale HTTPS→loopback senza credenziali riuscito. CI42306373563(ramo tecnico)/42306680853(main) entrambe verdi:687test LinuxNode22 e Windows nativo con taskSYSTEM, DPAPI/ACL, update/preflight/rollback/supervisor.55checkSQLisolati verdi, nessuna modifica DB/migration. Il PC gia associato richiede una sola installazione del nuovo pacchetto per abilitare gli aggiornamenti; collaudo fisico PC/TV resta al proprietario.

### URL deploy
- **Repo GitHub**: `git@github.com:mirkopiasenti/mirox-crm.git` (dal 2026-07-02, prima era `konahub-vendita-test` — redirect ancora attivo ma va usato il nome nuovo)
- **Netlify site di questa codebase**: **`mirox-crm`** (nome sito Netlify dal 2026-07-02, prima era il vecchio nome legato al test). Custom domain **`mirox-crm.it`** in production dal 2026-06-29 — tutte le functions, compreso Guardian, rispondono qui. Env vars Supabase, OpenAI, Telegram e degli altri servizi sono configurate su questo site
- **Guardian production**: sito `mirox-crm.it`, branch `main`, Supabase `lbgwamhjkjjfwgusafbi`, bot `@MiroxAiGuardianBot`. Dal 05/10/2026 il proprietario autorizza sviluppo e collaudo direttamente in produzione; nessun ambiente Guardian separato da ricreare.
- `test-upload-contratti-konahub.netlify.app` — vecchio URL di test del repo. **Non è più aggiornato** (le functions OTP rispondono 404). Deprecato — l'URL "buono" è `mirox-crm.it`
- `mirox-crm.netlify.app` — il 05/10/2026 il pannello Netlify Domain management lo mostra come alias del site `mirox-crm`, collegato a questo repository e a `mirox-crm.it`. La precedente indicazione di un progetto CC distinto su questo URL è obsoleta. Il repository/deploy storico del CC resta da identificare; i vincoli sulle tabelle condivise restano validi.

### Tabelle condivise — toccare con cautela (regole NON negoziabili)

Modifiche a schema / RLS / RPC / trigger su queste tabelle hanno rischio di **rompere il Call Center in produzione**:

`profili`, `anagrafica`, `appuntamenti`, `chiamate`, `call_center_lead_outbound*`, `orari_standard`, `blocchi`, `slot_bloccati`, `impostazioni`, `blacklist`

3 regole di coordinamento col CC prod:
1. **Solo modifiche DB additive** — mai DROP/RENAME colonne, mai CHECK più stretti
2. **Mai modificare RPC esistenti** (solo aggiungerne di nuove con nuovi nomi, es. `cerca_o_crea_anagrafica_v2`)
3. **Le RLS nuove devono includere anche le pagine vecchie** — chiavi `pagine_accessibili` riutilizzate identiche (no prefisso `cc_`)

→ **chiedere conferma all'utente** prima di alterare qualsiasi tabella di questa lista.

### Call Center — chiusura rilavorazioni per blacklist (18/11/2026)

Un inserimento in Black List chiude nella stessa transazione i ricontatti standard e outbound, i non presentati da lavorare, i passaggi in attesa di Legnago/Cerea e i lead outbound ancora da lavorare. Il riscontro usa il CF/P.IVA senza distinzione di maiuscole e i collegamenti già registrati con anagrafica, chiamata o lead. Rimangono disponibili chiamate, note, esiti e presenze originali. Le prenotazioni confermate senza una rilavorazione aperta seguono il flusso ordinario. La rimozione dalla Black List non riapre le attività chiuse.

La migration aggiunge un trigger privato al solo INSERT di `blacklist` e riconcilia una volta le attività ancora aperte dei clienti già in lista. La pagina Rilavorazione aggiorna le code e il badge al ritorno in primo piano, ricontrolla lo stato prima di aprire un'attività e conferma le presenze solo se la riga è ancora in coda. Applicazione su Supabase e push richiedono conferma esplicita.

---

## Architettura 3 layer

### Backup Aruba attivo (05/10/2026)

Destinazione scelta dall'utente: Aruba Object Storage in Italia e VPS italiano.
`scripts/backup/aruba.py` adatta il runner al servizio S3: endpoint HTTPS italiani
in allowlist, ACL private, versioni e Object Lock Compliance per ciascuna copia;
cifratura client AES-256-GCM tramite `cryptography`, senza dipendere dalle API SSE
o checksum AWS. Ogni upload viene riscaricato e verificato; di notte si ricontrollano
anche gli oggetti riutilizzati. Il timer systemd orario è abilitato dopo verifica off-site, restore isolato e monitor. Monitor Healthchecks esterno richiesto, con payload vuoto e avvisi
dei job falliti/mancanti; account configurato ed email errore ricevuta; prova mancata esecuzione riuscita.
Le dipendenze del runner sono isolate da npm, con lock Python 3.12 Linux x86_64.
Credenziali in file privato, caricato dal servizio tramite LoadCredential; chiave
cifratura da custodire anche separatamente.
Il file sorgente resta root-only 0600. La copia LoadCredential osservata sul VPS
e' root:root 0440 su mount in sola lettura, accessibile alla sola unita': il loader
la accetta esclusivamente nel CREDENTIALS_DIRECTORY sotto /run/credentials,
con nome private.json, directory root-owned non scrivibile e mount read-only.
Fuori da quel percorso restano obbligatori proprietario corrente e nessun accesso
di gruppo/altri; symlink, file pubblici e mount scrivibili vengono rifiutati.
Checkpoint e verifica completa Aruba alle 03:17 UTC, dopo la pulizia CRM
delle 02:30 UTC; `nightly_hour_utc` governa insieme classe retention e controllo
byte. Il template AWS conserva il default precedente 02 UTC.
Convenzione recupero sorgente: solo per HTTP/not_found 404, un duplicato nello
stesso inventario puo’ sostituire il download mancante se eTag e dimensione
corrispondono, i byte verificano il checksum MD5 o multipart a un solo part e
entrambi i record sono ancora stabili. Recupero esplicito nel manifest; nessuna
scrittura sulla sorgente. Altri errori/multipart ambigui restano bloccanti.
Convenzione trasferimenti: `storage_workers` da 1 a 8 (default 1; Aruba 8),
file temporaneo separato per oggetto, controlli DB serializzati, risultati ordinati
e manifest solo dopo tutti i successi; un errore annulla i lavori ancora in attesa.
Il runner legge soltanto Supabase, esporta DB e inventario Storage dallo stesso snapshot e pubblica il manifest per
ultimo. Non esegue restore, migration, modifiche Netlify o deploy del CRM.
Convenzione: dati/pacchetti di recupero solo in `.backup-private/` ignorata da Git;
mai in `dist/`, GitHub artifacts o log. Nessun Delete nel runner; lock Compliance
non riducibile durante il periodo configurato. Lifecycle/tag applicati e riletti,
estensione retention verificata live; scadenza effettiva delle versioni sintetiche osservata il 13 e 23/10/2026.
Prove restore solo su ambiente vuoto e isolato, con
integrazioni disattivate: il DB production e' condiviso col Call Center storico.
Account Aruba e VPS O2A4 in IT1 creati il 04/10/2026; Storage R1-IT a consumo
attivo (creato dal proprietario); bucket privato/versionato/Object Lock creato,
password fornita via file privato. Preflight e cifratura/readback/Compliance live
su dati sintetici verificati; lifecycle applicato/riletto, scadenza sintetica osservata il 13 e 23/10/2026.
Runner installato: 68 test sul VPS con utente servizio,
unit systemd verificate e timer enabled/active. Prima copia completa e restore
da Aruba riusciti: 6.584 file verificati, 100 tabelle/51.252 righe con valori identici.
Password DB/export verificati;
monitor Healthchecks periodo 1 ora/grace 1 ora; email errore ricevuta e assenza
ping rilevata nel collaudo (soglia temporanea 1+1 minuto poi ripristinata).
Il repository CRM pubblico viene clonato senza token; repository inaccessibili
bloccano il manifest completo, il CC storico resta da identificare.
Chiave service_role esistente salvata nel file privato;
TLS diretto IPv6 verificato con CA scaricata dal pannello Supabase autenticato.
`database.sslrootcert` accetta solo un percorso assoluto; mantiene `verify-full`
anche per pg_dump/pg_dumpall, senza cambiare le CA globali del sistema. `provision-aruba.sh` prepara Ubuntu 24.04 amd64 con repository
PGDG firmato, aggiornamenti e utente servizio; non abilita il timer. Dopo cloud-init
verificare da console l'identita' host SSH se cambia: mai ignorare il warning.
Template IT1: resize legacy non eseguibile con LV errato disabilitato solo dopo
verifica root gia' espanso >=98% del disco. Nessun resize/partizionamento eseguito;
un futuro ampliamento disco richiede verifica manuale (vedi guida backup).
Restore locale con `scripts/backup/restore-local.py`: immagine ufficiale PG17.6
fissata al digest, nessuna rete/porta/volume host, cron off, container effimero.
Restore dalla copia off-site verificato: 100 tabelle/51.252 righe, valori COPY identici. Non collauda API Supabase o ACL/ownership di produzione.
Il template AWS precedente resta disponibile ma non e' la destinazione scelta.
Credenziali/configurazioni esterne parziali: export Netlify autorizzato il 05/10;
20/28 valori Production conservati privatamente e cifrati Aruba, readback e confronto
verificati. 8 Secret write-only non recuperabili, utente senza copie: futura
riemissione coordinata, nessuna rotazione eseguita. Inventario fornito statico,
da aggiornare quando cambiano configurazioni/credenziali; status resta DA_COMPLETARE.
Un PDF sorgente resta non scaricabile, ma la
copia Aruba lo recupera da duplicato con checksum/dimensione verificati.
Dettagli e copertura residua in `docs/BACKUP_RIPRISTINO.md`.


Controlli nativi VPS: `audit.py` + `mirox-backup-audit.service/.timer` abilitati
alle 06:47 UTC ogni giorno (ritardo casuale massimo 2 minuti). Preflight e ultimo
manifest completo entro 3 ore; prova lifecycle su una versione sintetica con lock
2 giorni, allarme se scompare prima o persiste oltre 7 giorni. Scadenza reale sintetica osservata il 13 e 23/10/2026. Una volta per trimestre ripristina dump/ruoli Aruba tramite
`restore-local.py`: prima prova 05/10, 100 tabelle/51.313 righe, valori COPY identici,
18,5 s; seconda esecuzione verifica lo skip trimestrale. Audit root solo per
avviare/arrestare Docker, codice root-owned, LoadCredential e stato root-only;
backup orario resta non privilegiato. Monitor dedicato 24h/grace 12h/email ON,
ping di successo osservato. Nessuna API Auth/Storage o ACL di produzione collaudata.
`maintenance.py` esporta una copia TAR indipendente cifrata da versioni esatte,
verifica SHA256 e AES-GCM, senza conservare plaintext. Verifica offline senza S3,
progetto/chiave/manifest e nomi TAR vincolati; niente estrazione libera. La custodia
su supporto fisicamente scollegato richiede il proprietario, chiave separata.
Copia indipendente checkpoint 11:46 sul Mac: 6.585 file/1,16 GB, SHA256/AES-GCM
verificati senza rete e senza credenziali S3; strumenti in `.backup-private/offline/`.
Custodia fisica su supporto scollegato ancora da confermare dal proprietario.
Config Auth SMTP disabilitato/sessioni/13 template e 7 pagine avanzate salvata privatamente; zona DNS
Aruba autorevole esportata BIND. Config esterne statiche da aggiornare dopo cambi.
Il 05/10 l'utente ha rinviato esplicitamente nuovo progetto Supabase e collaudo CRM
completo fino alla rimozione del Call Center test: non creare progetti o rimuovere
ambienti in autonomia. Otto Secret Netlify e restore gestito restano punti aperti.


Verifica storico read-only 23/10: 441 avvii orari, 418 riusciti/23 falliti,
massimo intervallo copie circa 8 ore; ultima full/checkpoint giornaliero riuscita
19/10, quattro successivi falliti. Ultima copia 23/10 17:18 valida: 7.298 file,
11 bucket (Subentri incluso), hash/AES verificati; 176 manifest conservati validi.
Audit: una failure 22/10 e successo 23/10, probabile soglia lifecycle da verificare,
causa non certa per log generici. Nessuna correzione ancora applicata: servono
diagnostica ripulita, retry e recupero giornaliero. Inventario Netlify off-site
ancora iniziale (28/20/8), successive configurazioni da riallineare. Rapporto:
`docs/BACKUP_VERIFICA_STORICO_2026-10-23.md`; non presumere che tutto sia regolare.

### 1. Frontend (`/`, `/moduli/`, `/moduli/call-center/`, `/js/`, `/css/`)

Pagine HTML statiche, no bundler. Netlify esegue `scripts/build-static.js` e pubblica esclusivamente `dist/`, generata copiando gli HTML root e le directory `assets/`, `css/`, `js/`, `moduli/`; `dist/` è ignorata da Git. La build sostituisce il guard sorgente `js/config.js` con la configurazione Supabase dell'ambiente, espone soltanto commit/deploy non sensibili per correlare la telemetria e inietta `js/mirox-telemetry.js` nelle pagine che caricano `mirox-api.js`. Genera inoltre `dist/_headers` con una CSP limitata allo stesso host. Ogni branch Netlify diversa da `main` e' staging: senza `MIROX_PUBLIC_SUPABASE_URL` e `MIROX_PUBLIC_SUPABASE_ANON_KEY` dedicate la build fallisce, e il project ref produzione `lbgwamhjkjjfwgusafbi` e' sempre rifiutato. `imposta-password.html` e' il callback Auth degli inviti: scambia code/token con una sessione, rimuove i token dalla URL, richiede almeno 12 caratteri e salva la password con `auth.updateUser()` senza mostrarla agli amministratori. Backend, migration, test, script, file Markdown e configurazioni non devono mai essere aggiunti alla lista pubblica. `/moduli/call-center/` contiene il modulo CC integrato (Fase 1, vedi sezione dedicata). `dashboard.html` contiene anche il sottomenu Applicazioni: il bottone topbar `#btnApplicazioni`, collocato prima di Appuntamenti Oggi, espande `#applicationsDrawer` tra topbar e saluto e sposta il contenuto sottostante senza sovrapporlo; i riquadri applicazione mantengono le dimensioni dei bottoni topbar. La voce `Compilatore Malpractis` collega a `moduli/compilatore_malpractis.html` (ricerca anagrafica e generazione PDF ASK). La voce `Compilatore Subentri` collega a `moduli/compilatore_subentri.html`, con CSS `css/compilatore-subentri.css` e logica `js/compilatore-subentri.js`; la prima voce è `Compilatore disdette` e collega a `moduli/compilatore_disdette.html`, che offre scelta fra quattro moduli, compilazione guidata, ricerca anagrafica CRM, duplicazione SIM/Fisso nello stesso cluster e storico PDF con numero cessato. L'azione flottante `#btnSegnalaProblema` mostra la mascotte intera di dimensioni ridotte `assets/kona-guardian-robot.png` con una nuvoletta di chat compatta alla sua sinistra e apre `moduli/segnala-problema.html`, chat guidata autenticata del primo agente KONA AI Guardian. Le pagine `admin*.html` alla root costituiscono il **Pannello Admin Mirox** (`admin.html` hub + configurazioni + gare + KPI Vendita/Call Center), tutte gated da `profili.ruolo='admin'`. La shell condivisa dell'area Admin è generata da `js/admin-shell.js` e stilizzata da `css/admin-shell.css`: sidebar sinistra persistente su desktop, drawer su mobile e area operativa a destra. Le tre pagine KPI aggiungono `css/admin-kpi.css`; Consumer e Business condividono `js/admin-kpi-vendita-consumer.js`, mentre il Call Center usa `js/admin-kpi-call-center.js`. JS condiviso Mirox esposto su `window`:

`moduli/anagrafiche.html` è la pagina del reparto Post-Vendita per la consultazione dell'intera tabella `anagrafica`: la dashboard la espone come card nel tab Post-Vendita; mostra cluster, ragione sociale, cellulare e comune, apre gli altri campi in un popup, applica filtri server-side e pagina a 50 righe. Il filtro comuni è un multi-selettore ricercabile alimentato dai valori realmente presenti a DB e consente fino a 30 scelte contemporanee. Tutti gli account attivi possono modificare i campi anagrafici dal popup, ma il salvataggio parte solo dopo una conferma `MiroxUI`; Comune usa autocomplete ISTAT server-side, provincia viene compilata automaticamente e i valori legacy restano modificabili se la località non cambia. La function applica allowlist, validazione e controllo ottimistico su `updated_at`. Il tasto di eliminazione è mostrato solo agli admin e la function rifiuta comunque utenti non-admin o righe collegate a qualunque storico CRM. Il browser non legge né scrive direttamente le tabelle: usa `gestisci-anagrafiche`, che valida il JWT e genera anche l'export `.xlsx` completo tramite `fflate@0.8.3`.

| File JS | Espone | Uso |
|---|---|---|
| `js/identita-upload-core.js` | `window.MiroxIdentitaCore` / CommonJS | Confronto identita/anagrafica, cittadinanza UE e obbligo permesso Consumer VAR |
| `js/identita-upload-ui.js` | `window.MiroxIdentitaUpload` | Lettura anticipata, conferma manuale e ricevuta legata ai PDF; rilascio28/10 |
| `js/verifica-contratti-core.js` | `window.MiroxVerificaCore` / CommonJS | Matching documentale, date firma/scadenza, ICCID, bollette e CSV, esiti puri |
| `js/verifica-contratti-automatica.js` | `window.MiroxVerificaAuto` | Asset del pannello esiti/CSV, scollegato da Verifica Contratti dal 10/11/2026 |
| `js/subentri-core.js` | `window.MiroxSubentri` / CommonJS server | Campi, consensi, categorie documentali e validazione pura condivisa del Compilatore Subentri |
| `js/vendita-pda-core.js` | `window.MiroxPda` / CommonJS server | Normalizza codici contratto e cliente/telefoni/importi e valida dati PDA/Mobile condivisi |
| `js/vendita-pda-ui.js` | `window.MiroxPdaUI` | Popup codice/costo/contatto e gestione Professional Cloud, controllo duplicati e editor PDA condiviso fra wizard e consultazione |
| `js/customer-base-device.js` | `window.MiroxCustomerBaseDevice` / CommonJS server | Vincola dispositivo e acquisto nelle due combinazioni Customer Base finanziato/VAR |
| `js/dashboard-report-core.js` | `window.MiroxDashboardReport` / CommonJS server | Motore puro condiviso con Target e Admin: matching, pesi, calendario, righe Day/Mensile, netto e dettaglio Luce & Gas, gare mensili e compensi |
| `js/monitor-report-core.js` | `window.MiroxMonitorReport` / CommonJS | KPI TV dalla sola proiezione tecnica; usa il core Dashboard e lo stato mensile puro condiviso con Target, nessuna rete o credenziale |
| `js/config.js` | `window.db`, `window.MiroxEnvironment` | Guard nel sorgente; la build genera il client con URL + publishable/anon key dell'ambiente |
| `js/mirox-permissions-core.js` | `window.MiroxPermissions` / CommonJS | Catalogo 20 pagine, permessi puri e dipendenze lettura/scrittura per API e DB |
| `js/mirox-permissions-ui.js` | `window.MiroxPermissionsUI` | Nasconde menu, gestisce blocchi e iniziale attesa autorizzazioni; caricato con il catalogo nella head prima di Auth |
| `js/auth.js` | `window.Auth` | `richiediAuth()` guard, `logout()`, `getProfilo()`. Le operazioni sensibili sono autorizzate per ruolo lato server; il frontend non richiede password operative o una seconda immissione della password account |
| `js/mirox-safe.js` | `window.MiroxSafe` | `escapeHtml`, `safeUrl`, `isUuid`, `isRecordId`, `safeCssColor`. Caricato da tutte le pagine per impedire che dati DB/input diventino markup, URL o handler eseguibili |
| `js/anagrafica-helper.js` | `window.AnagraficaHelper` | `detectKind`, `cerca`, `cercaOcrea`, `setupAnagraficaSection` |
| `js/mirox-ui.js` | `window.MiroxUI` | `alert/confirm/prompt/loading/toast/allegati`. `allegati()` accetta sia `{url}` legacy sia `{bucket, path}` (genera signed URL on-click via MiroxStorage); `extension` opzionale PDF/JPG/JPEG/PNG mantiene icona e download coerenti per le immagini, default PDF invariato. Popup sovrapposti con Escape sul solo popup superiore, chiusura idempotente e opzione `canClose` per i salvataggi in corso |
| `js/mirox-storage.js` | `window.MiroxStorage` | `signedUrl(bucket,path,exp)`, `openAttachment(bucket,path)` — signed URL on-demand per i bucket privati (vedi sezione "Storage buckets") |
| `js/mirox-storage-upload.js` | `window.MiroxStorageUpload` | `upload({file,bucket,path})` — invia i PDF dei moduli e gli allegati PDF/immagine di Segnalazioni a `upload-documento-modulo`; nessuna scrittura Storage diretta dal browser |
| `js/mirox-api.js` | `window.MiroxApi` | `fetch(url, opts)` wrapper che inietta `Authorization: Bearer <jwt>` dalla sessione Supabase. Usare per TUTTE le chiamate alle Netlify functions (vedi "Auth functions"). **Auto-refresh trasparente del JWT** (dal 2026-07-01): se il token e' entro 60s dalla scadenza chiama `refreshSession()` prima del fetch; se una function risponde 401 tenta refresh + retry una volta; se anche il retry fallisce mostra toast "Sessione scaduta" e redireziona a `index.html`. Refresh proattivo anche su `visibilitychange`/`pageshow` e via heartbeat 5 min (copre PC in sleep e tab in background dove il timer interno di supabase-js viene throttled dal browser). Espone anche `MiroxApi.refreshSession()` per forzare un refresh esplicito |
| `js/cc-disponibilita.js` | `window.MiroxCcDisponibilita` | Slot via API autenticata con MiroxApi e messaggio sui rifiuti planning; tre flussi CC comuni, nessun documento Personale nel client; online04/11 |
| `js/mirox-telemetry.js` | `window.MiroxTelemetry` | Cattura eccezioni frontend, promise rifiutate e telemetria HTTP in forma ripulita; usa una coda breve in memoria e invia batch solo con sessione autenticata. Non legge form, body, storage, allegati o segreti |
| `js/mirox-upload.js` | `window.MiroxUpload` | drag-drop binding su `.mx-drop-zone` e `.file-drop`; anteprima PDF prima di accettare file selezionati/trascinati (`previewPdfFile`, `previewPdfFiles`, `confirmFilesForInput`) |
| `js/mirox-folder.js` | `window.MiroxFolder` | `build(oldName, newName, date)` per nomi cartella Storage |
| `js/mirox-mailer.js` | `window.MiroxMailer` | `send({to, template, vars})` |
| `js/admin-shell.js` | `window.MiroxAdminShell` | Shell comune delle pagine `admin*.html`: genera sidebar a reparti, evidenzia il modulo corrente, gestisce accordion, drawer mobile, profilo e logout. `KPI` contiene `Vendita - Consumer`, `Vendita - Business` e `Call Center` |
| `js/vendita-storage-helper.js` | `uploadVenditaDocumento(...)` | wrapper upload PDF via Netlify function |

### 2. Server (`/netlify/functions/`, Node >=22)

`admin-monitor.js` (GET/POST) gestisce postazioni solo per admin fresco;
`monitor-kpi.js` ha autenticazione dispositivo dedicata, GET aggregati e POST
solo associazione monouso/rate-limited. Nessuna API anonima per leggere KPI.

`admin-permessi-pagine.js` (GET/POST) e' admin-only: elenco utenti/ACL, audit per utente, salvataggio versionato. `_lib/page-permissions.js` rilegge profilo/ACL sulle API protette tramite endpoint statico dichiarato nella function; nessun permesso proveniente da header, Referer o body client. `upload-documento-modulo` verifica inoltre il bucket dopo il multipart. Admin/ruoli specifici preesistenti restano richiesti.

Nuova function del28/10 `verifica-identita-upload.js`: JWT/permesso upload_contratti, lettura PDF e conferma manuale, ricevuta HMAC. Nessun cron, chiave o invio nuovo.

Planning personale (locale29/10): `gestisci-planning.js` usa JWT/profilo freschi, distingue Admin/proprietario e serve PDFKit in memoria; `planning-pdf.js` include il logo ufficiale configurato in Netlify. Nessun cron/env/dipendenza runtime nuova; migration applicata production20261029210434; deploy verificato29/10.

Disponibilita CC (pubblicata04/11): `gestisci-disponibilita-cc.js` GET con JWT e rilettura profilo attivo/ruolo/chiavi CC; admin o una fra `prenota_interno`, `registra_chiamata`, `appuntamenti`, `call_center_lead_outbound`, `rilavorazione`. Restituisce solo slot/no-store tramite nuova RPC service-only. `public-prenota` GET usa lo stesso filtro, POST conserva la RPC atomica storica con ulteriore guard DB aggiuntiva. Nessun nuovo cron/env/dipendenza, nessun fallback legacy su errori. Conferme esplicite tabella condivisa e push ricevute04/11; migration applicata20261104220255, pubblicazione verificata online04/11.

Verifica Contratti automatica (27/10, modalità collaudo): `gestisci-verifica-automatica.js` gestisce JWT/ACL, collaudi, CSV storico, configurazione e notifiche. Il background esistente usa HMAC e timestamp di 60 secondi. Il cron ogni minuto recupera prove assistite esplicite e, in modalità attiva, turni delle 21:00 Europe/Rome e riesami. Nel ramo Energia recupera indipendentemente la coda di preparazione CSV. Gli helper `_lib/energia-*.js` e l’OCR locale sono server-side. Il pacchetto Netlify della funzione background include il modello italiano e gli asset WASM.

Tutte le functions usano `SUPABASE_SERVICE_ROLE_KEY` e bypassano le RLS. Per questo motivo **TUTTE le functions tranne i cron Netlify, `public-prenota`, `guardian-telegram-webhook`, `guardian-codex-worker`, `guardian-voice-background`, `target-telegram-webhook` e `target-worker-background` e `verifica-contratti-background`, `energia-webhook-background`** richiedono `Authorization: Bearer <jwt>` valido (eccezione aggiuntiva circoscritta: ramo telefono di `scanner-documenti`, capability HMAC descritta nella sezione scanner) (validato via `_lib/require-auth.js`). `guardian-telemetry-ingest` è autenticata e accetta soltanto eventi tecnici a schema chiuso; `guardian-codex-worker` è protetta da HMAC e da un lease server-only. Il webhook Guardian e' una seconda eccezione pubblica ma richiede sia il secret token Telegram sia il `chat_id` di Mirko. Nessuno degli endpoint è un endpoint anonimo generico. `admin-vendita-config`, `admin-kpi-vendita-consumer`, `admin-kpi-call-center`, `gestisci-controllo-fissi`, `elimina-vendita-contratto`, le action manuali di `gestisci-controllo-lg` e le action sensibili di `gestisci-operazioni-post-vendita` richiedono ulteriore check `ruolo='admin'`. Il client deve usare `MiroxApi.fetch()` o aggiungere l'header manualmente. Le funzioni Guardian condividono inoltre `guardian-telemetry`, `guardian-triage`, `with-telemetry` e l'outbox dell'Observer:

- `target-telegram-webhook.js` (POST) — secret Telegram dedicato e chat privata Mirko; accoda testo/vocali Target con dedupe.
- `target-worker-background.js` (POST background) — HMAC + timestamp, lease della sessione e checkpoint di invio; report, memoria e dialogo read-only.
- `cron-target-reports.js` (scheduled `*/5 * * * *`) — crea i report alle 19:45 Europe/Rome con calendario nazionale, deduplica data e risveglia la coda; attivo solo con configurazione Target production.
- `vendita-config.js` (GET) — catalogo per wizard
- `admin-vendita-config.js` (GET/POST action-based) — CRUD admin offerte/opzioni/reload, replace regole documentali e action `test_energia_webhook` con rilettura del profilo admin attivo.
- `energia-webhook-background.js` (POST background) — invocazione interna con HMAC e timestamp, lease a token e POST Grokbot con timeout. `cron-verifica-contratti` risveglia il worker ogni minuto se necessario, indipendentemente dall'esito e dalla modalità del verificatore storico.
- `segnalazioni-piu-sicuri.js` e `segnalazioni-piu-sicuri-esito.js` (POST) — creazione con ACL Segnalazioni, collaudo Admin e ricezione server-to-server con token dedicato. Il cron esistente elabora la coda Più Sicuri con lease e retry, con configurazione propria.
- `admin-kpi-vendita-consumer.js` (GET) — endpoint admin-only condiviso dai KPI Vendita Consumer e Business. Accetta soltanto `cluster=Consumer|Business`, poi aggrega Mobile, Fisso, Customer Base, Energia/Luce & Gas, Allarmi e Assicurazioni per anno/punto vendita; la scheda Customer Base è esposta dalla sola pagina Consumer. Combina `vendita_contratti` con le tabelle post-vendita per stati, tecnologie e attivazioni; legge inoltre modalità di pagamento Allarmi e `punteggio_gara_totale` Assicurazioni. Produce sia i totali sia le stesse metriche per operatore canonico, usate dal filtro globale, leggendo esclusivamente `profili.id`, `profili.nome` e `profili.alias_di`.
- `admin-kpi-call-center.js` (GET) — endpoint admin-only che classifica `chiamate` come Consumer e `call_center_lead_outbound_chiamate` come Business outbound, aggrega per giorno e operatrice e restituisce serie annuali per le viste giornaliera, settimane del mese e mensile. `created_at` determina il giorno di lavoro: `originato_da_id IS NULL` vale come nuovo fissato, altrimenti come rischedulato. Presenza ed esiti seguono `data_ora`; le chiusure automatiche per cliente passato in anticipo sono vinte e non annullate, mentre i presentati senza esito sono `Da esitare`. Consolida gli alias tramite `profili.alias_di` e non modifica le tabelle Call Center condivise.
- `crea-vendita-pratica-carrello.js` (POST action-based) — `create`: anagrafica upsert → pratica `bozza` → N contratti, PDA e validazioni; l'operatore è derivato dal JWT e non dal payload. I PDA di più contratti della stessa categoria vengono promossi con suffisso progressivo per evitare collisioni Storage. I quattro componenti punteggio sono letti dal catalogo con parser stretto, poi confrontati con la riga realmente restituita dal DB: una divergenza attiva il rollback della pratica in bozza. `finalize`: dopo tutti gli upload passa la pratica a `inviata` e chiude gli eventi CC. `rollback_upload_failure`: elimina in modo compensativo pratica `bozza`, contratti, record documento e file già caricati. Le action sono idempotenti e consentite solo all'operatore proprietario o a un admin. Il reinserimento è validato anche server-side su stessa anagrafica, categoria, mese solare Europe/Rome e stato post-vendita. Cellulare obbligatorio; email obbligatoria per Consumer/Business e facoltativa per Turista. Prima di scrivere anagrafica/bozza, verifica categoria e campi PDA, duplicati nel payload e a DB; l’indice UNIQUE intercetta le gare concorrenti, con rollback compensativo e risposta 409.
- `upload-vendita-documento.js` (POST multipart busboy, max 20MB) — accetta solo file con MIME e firma `%PDF-`, verifica proprietà operatore/admin per le bozze e consente agli operatori attivi la gestione delle pratiche `inviata` da Verifica Contratti. Valida relazioni pratica/anagrafica/contratto, deriva il path dalla pratica a DB e usa come `uploaded_by` il profilo autenticato. Rollback del file se l'INSERT DB fallisce. In staging con `temp_session_id` salva in `temp/<sess>/` senza record DB.
- `upload-documento-modulo.js` (POST multipart busboy, max 20MB) — upload server-side autenticato per `apri-chiudi-files`, `switch-sim-files`, `comodato-files`, `rimborsi-files`, `protecta-files`, `segnalazioni-files`. Verifica firma e MIME dei PDF e delle immagini accettate in Segnalazioni, bucket, struttura path e limite di 20 MB; usa `upsert:false`, genera un suffisso anti-collisione conservando l'estensione e registra `uploaded_by` dal JWT nei metadati Storage.
- `gestisci-vendita-contratto.js` (POST action-based) — `update` (`save`/`verify`/`reopen`) e `delete_document` per Verifica Contratti. Accetta solo campi in allowlist; aggiorna snapshot/punteggi dal catalogo soltanto quando cambia l'ID corrispondente, rifiuta punteggi nulli/non numerici e confronta la riga post-UPDATE con i componenti attesi. Imposta `controllato_da`/`updated_by` dal JWT e gestisce rimozione Storage + record DB. Sostituisce UPDATE/INSERT/DELETE diretti dal browser su `vendita_contratti`/`vendita_documenti`. Nuove action PDA: `check_codice` consulta globalmente; `update_pda` modifica solo gli sette nuovi campi per utenti attivi, con `expected_updated_at`, senza punteggi/stato/anagrafica. Collisione DB = 409 `contratto_duplicato`.
  Action note get_note_contratto/add_nota_contratto: sola ACL Verifica Contratti, lettura/storico append-only via _lib/contract-notes, tutti gli stati/categorie e nessun UPDATE del contratto o riesame. Registro/migration locale nella sezione Note contratto.
- `gestisci-controllo-fissi.js` (POST action-based, admin-only) — `reopen_activation` riporta una riga da `Attivo` o `KO` a `In Attivazione` soltanto se lo stato corrente è ancora uno dei due, azzera `data_attivazione` e `motivo_ko` e registra data/autore del ripristino dai dati JWT.
- `gestisci-controllo-lg.js` (POST action-based) — `csv_update_batch` applica fino a 50 esiti WindTre per richiesta agli account autenticati e ricontrolla atomicamente `esito_manuale_bloccato=false`; `set_manual_outcome` e `unlock_manual_outcome` sono admin-only. Lo stato manuale richiede motivazione, registra autore/data, azzera i dettagli rifiuto provenienti dal CSV e rimane protetto finche' un admin non riattiva l'automatismo.
- `gestisci-operazioni-post-vendita.js` (POST action-based) — sostituisce tutte le scritture browser su `post_vendita_gestione_rimborsi`: creazione, associazione path PDF e completamento restano disponibili agli account autenticati; `create_rimborso_manuale` è admin-only. `mark_apri_chiudi_ko` è disponibile agli account autenticati attivi, accetta soltanto pratiche ancora `IN CORSO` e aggiorna tramite service role. Operatore e stato del rimborso manuale sono derivati lato server. Migration post-deploy `056`: rimborsi write server-only e trigger DB che continua a impedire di introdurre `vendita_apri_chiudi.stato='KO'` con una scrittura diretta da sessioni non-admin.
- `gestisci-subentri.js` (GET/POST JSON, multipart e risposta PDF per la procedura PEC) — endpoint autenticato del Compilatore Subentri: ricerche CRM esatte per ruolo e categoria (P.IVA per il soggetto Microbusiness, CF personale per i privati), `create` con UUID idempotente/modalità e manifest immutabili (standard senza allegati, invia_pratica con gruppi per categoria e mortis causa), upload singolo PDF/JPEG/PNG max 4 MiB vincolato alla propria bozza, `finalize` con verifica byte/SHA256 di tutti gli allegati e censimento delle nuove anagrafiche insieme alla chiusura dei quattro tipi con modulo, storico globale dei PDF generati e delle pratiche 1928 archiviate, `documents`, `signed_url` (300 s), `duplicate_data` per i moduli e `procedura_1928` per il PDF PEC dietro la stessa ACL. Usa esclusivamente `subentri_generati`/`subentri-files`; anagrafica solo letta. Errori tecnici ripuliti, nessun upload diretto dal browser.
- `gestisci-malpractis.js` (GET/POST) — ricerca anagrafica e PDF originale ASK, ACL dedicata; archivio privato, storico/PDF/duplica dati, dati rivenditore fissi, nessun invio. Dettagli nella sezione Compilatore Malpractis.
- `apri-segnalazione-mobile.js` (POST) — sola ACL Verifica Contratti fresca per aprire dal contratto Mobile e, nell’estensione pubblicata18/11, Fisso; la pagina Segnalazioni mantiene la sua ACL separata. Copie Storage e creazione Da gestire idempotente. Migration applicata/riletta20261114092756.
- `gestisci-disdette.js` (GET/POST action-based) — genera con `pdf-lib` uno dei quattro moduli WindTre precompilati, carica il risultato nel bucket privato `disdette-files`, registra numero cessato e snapshot validato in `disdette_generate`, elenca lo storico e crea signed URL di 5 minuti. L’action `duplicate_data` restituisce lo snapshot soltanto per SIM/Fisso dello stesso cluster; la ricerca GET `action=search_anagrafica` interroga `cf_piva`, `ragione_sociale` e `nome_referente` senza scrivere su `anagrafica`. Tutte le operazioni sono autenticate e la service role è l'unico soggetto con accesso diretto a tabella e bucket.
- `elimina-vendita-contratto.js` (POST) — admin-only; elimina definitivamente contratto, record collegati e allegati Storage, e la pratica se rimane vuota.
- `ocr-pda.js` (POST multipart, max 20MB) — OCR del PDA via Claude API (`claude-haiku-5-5`). **Dati cliente**: cf_piva, ragione_sociale, nome_referente, cellulare, email, provincia, comune, via, civico. **Codice Rivenditore** (dal 2026-07-18, migration `050`): `codice_rivenditore` estratto dal "Codice POS" WindTre, valori ammessi solo `'9001415852'` (Legnago) o `'9000822241'` (Cerea), altrimenti `null`. **Dati dispositivo** (dal 2026-06-26, PDA WindTre Mobile/Customer Base): `dispositivo_presente` (bool nullable: presenza/assenza esplicita/incerto), `tipo_acquisto` ('VAR' o 'Finanziamento'), `imei` (15 cifre), `prezzo_device` (stringa numerica es. "399.9"), `smartphone_reload` (bool nullable: true=SI[X], false=NO[X], null=sezione assente). Riconoscimento VAR vs Finanziamento via 3 segnali concordi nel PDA: titolo pagina ("Offerta con Finanziamento" vs "Offerta Vendita a Rate"), header sezione ("OFFERTA CON FINANZIAMENTO" vs "VENDITA A RATE"), riga Opzioni/servizi della SIM ("Vendita con Finanziamento" vs "Vendita a rate"). Validazione server-side: tipo_acquisto solo enum, imei regex 15 cifre, prezzo_device regex numerico (altrimenti `null` per evitare di sporcare il form). `finanziaria` e `kolme` NON sono estratti (non presenti nel PDA, compilazione manuale operatore). 200 con `data: {...}` se l'OCR estrae (campi `null` se parziale). In caso di errore "hard" l'errore Anthropic viene classificato in `error_code` strutturato: `ocr_credit_exhausted` (credit balance low → 503), `ocr_rate_limited` (429 → 503), `ocr_unavailable` (5xx/529 → 503), `ocr_auth_error` (401/403 → 503), `ocr_generic_error` (default → 500). Payload errore: `{success:false, error, error_code, http_status, provider_status, provider_message}`. Il client decide il popup in base a `error_code`. Richiede `ANTHROPIC_API_KEY`. Estrae inoltre codice PDA e dati Mobile (costo base, numero SIM, MNP, operatore, presenza portabilita); `cellulare` proviene esclusivamente dalla firma elettronica. Output max2400 token ed effort low su Haiku5.5; stessa chiave API, senza modifica delle regole estrattive. Estrae `tipo_attivazione_fisso` dalla casella nuova linea/numero attivo, con null per dato assente o ambiguo. Numerazioni e tipo attivazione recuperati anche da testo PDF per coordinate tramite `_lib/pda-pdf-text.js` e `unpdf@1.9.1`, esterno esbuild. Estrae anche codice_cliente WindTre, distinto dal codice contratto. Estrae professional_cloud nullable dalla SIM contrattuale Mobile o da Opzioni aggiuntive Fisso; No testuale richiede accordo AI, incerto manuale.
- **Compatibilità cellulare OCR**: il prompt di `ocr-pda` deve accettare ed estrarre numerazioni mobili italiane di 9 o 10 cifre; non reintrodurre l'assunzione rigida delle sole 10 cifre.
- `search-anagrafica.js` (GET) — lookup CF/PIVA Include codici cliente WindTre dal registro anagrafico, con relazione opzionale.
- `gestisci-anagrafiche.js` (GET/POST action-based) — lettura server-side paginata di `anagrafica`, filtro `cluster`, fino a 30 comuni esatti e nominativo; `action=comuni` ricava e mette in cache per 15 minuti i soli valori distinti non vuoti, `action=comuni_istat` cerca per prefisso nel catalogo ufficiale server-only e `action=export` genera il file `.xlsx` completo con gli stessi filtri. `update` è disponibile agli account CRM autenticati e attivi, accetta soltanto i campi anagrafici previsti, valida la selezione ISTAT quando Comune/Provincia cambiano e usa `updated_at` per impedire sovrascritture concorrenti; i valori legacy invariati restano modificabili. `delete` ripete il controllo `ruolo='admin'` lato server e procede solo se nessuna tabella CRM referenzia la riga.
- `mirox-send-email.js` (POST) — mailer autenticato
- `guardian-incidents.js` (GET/POST action-based) — endpoint autenticato della pagina `Segnala Problema`. Ogni richiesta nasce come `problema` o `miglioria`; la raccolta Structured Outputs usa domande e criteri diversi per i due tipi. Gli operatori creano/proseguono solo le proprie richieste; gli admin possono elencarle tutte. Identita', contesto sicuro e ownership sono derivati lato server; tabelle Guardian mai accessibili direttamente dal browser. Il fallback deterministico non blocca l'operatore.
- `guardian-telemetry-ingest.js` (POST) — endpoint autenticato per batch di massimo 20 eventi e 64 KB. Ripulisce nuovamente il payload, forza l'ambiente server, calcola fingerprint, deduplica gli `event_id` e aggiorna `kona_ai_eventi_tecnici`/`kona_ai_segnali`.
- `guardian-telegram-webhook.js` (POST) — webhook pubblico solo per necessita' Telegram, protetto da `X-Telegram-Bot-Api-Secret-Token`, confronto constant-time e allowlist rigida `TELEGRAM_GUARDIAN_OWNER_CHAT_ID`. Accetta testo o vocali conclusi, trascritti via Audio Transcriptions; gestisce `/richieste` (con alias `/incidenti`), `/salute`, `/apri`, `/nuovo`, `/nuovo_miglioria`, analisi Guardian, archiviazione e `Approva lavorazione`. Qualunque pulsante operativo collega automaticamente la sessione Telegram alla richiesta scelta, così i messaggi liberi successivi restano nella conversazione corretta; `Archivia` azzera invece la richiesta attiva. `/salute` espone soltanto contatori e checkpoint tecnici dell'Observer, senza dati CRM. L'approvazione crea un audit `prepara_fix` e porta la richiesta a `fix_approvato`, ma non esegue codice finche' Codex non e' collegato.
- `guardian-voice-background.js` (POST background) — HMAC Guardian + timestamp fresco, proprietario solo da configurazione server, coda vocali privata e lease per chat. Il webhook salva prima dell’ack; retry automatici limitati e consegne ambigue sospese, ripresa solo da pulsante owner.
- `guardian-codex-worker.js` (POST) — endpoint interno protetto da firma HMAC. Gestisce claim con lease, heartbeat e risultato delle esecuzioni `analisi_codex`, `analisi_automatica`, `scansione_migliorie`, `prepara_patch`, `test_staging` e `rilascio_produzione`; recupera al workflow soltanto contesto Guardian ridotto e invia l'esito a Telegram. Gli esiti automatici sono tradotti in sezioni comprensibili (`Che cosa significa`, conclusione, singola informazione necessaria e prossimo passo). Se `safe_to_prepare_patch` e' falso o mancano dati, il bottone patch viene sostituito da `Aggiungi informazioni`. Per `prepara_patch`, `RICHIEDE_INFORMAZIONI` e `BLOCCATA` chiudono regolarmente il lease senza fingere una modifica e senza abilitare i test della branch. Non accetta JWT, non espone segreti e non concede accesso browser alle tabelle.
- `guardian-telemetry-ingest.js` deve esportare esplicitamente `handler`: viene importato da `_lib/with-telemetry.js` anche durante il caricamento del worker; un export incoerente rompe il bundle Netlify prima della verifica HMAC.
- `cron-rientro-sim.js` (scheduled `0 7 * * *`) — notifica giornaliera switch SIM. **Non auth-gated** (chiamata dal cron Netlify, non da utente). Con `MIROX_DEPLOY_ENV=staging` termina subito con `skipped`, senza DB o email.
- `cron-pulizia-operativa.js` (scheduled `30 2 * * *`) — scade OTP pending, elimina contatori rate-limit scaduti, recupera fino a 100 pratiche `bozza` oltre 24 ore eliminando prima i PDF noti e poi il record DB, rimuove il contesto tecnico Guardian oltre 90 giorni ed elimina gli eventi Observer oltre `expires_at`. **Non auth-gated** (cron Netlify). Con `MIROX_DEPLOY_ENV=staging` termina subito con `skipped`, senza DB o Storage.
- `cron-guardian-observer.js` (scheduled `*/5 * * * *`) — legge segnali tecnici già ripuliti, apre incidenti `monitoraggio` sopra soglia, crea esecuzioni automatiche entro budget, accoda Telegram e ritenta le notifiche fallite. **Non auth-gated** (cron Netlify); non modifica repository, dati CRM o produzione.
- `public-prenota.js` (GET/POST) — **endpoint pubblico** chiamato dal form `prenota.html` (anon). GET ritorna gli slot via `get_slot_disponibili`; POST usa la nuova RPC `public_prenota_appuntamento_v1` (migration `055`), che prende un advisory lock e ricontrolla lo slot nella stessa transazione dell'INSERT. Rate limit persistente su Postgres tramite fingerprint SHA256 dell'IP: 60 GET e 6 POST ogni 10 minuti; fail-closed se il limiter non risponde. **Non auth-gated** (intenzionalmente pubblico).
- `garantisci-anagrafica.js` (POST) — upsert anagrafica (lookup CF/PIVA → update campi vuoti / cambiati o insert). Chiamato dal wizard upload-contratti PRIMA della raccolta consenso privacy: il consenso ha bisogno di `anagrafica_id` ma il backend del carrello finora la creava solo al submit. Idempotente con `crea-vendita-pratica-carrello` (entrambi fanno lo stesso lookup/update). Vedi sezione "Sistema consensi privacy GDPR". Aggiunge codici cliente WindTre al registro collegato senza sostituire i precedenti.
- `check-consenso-privacy.js` (GET) — `?anagrafica_id=<uuid>`. Cerca una dichiarazione `stato='confermato'`, non scaduta, non revocata e con `informativa_versione` appartenente alle versioni correnti cartacea/digitale. Il filtro impedisce di riusare retroattivamente informative precedenti. Con `include_history=true` la response additiva espone anche `esito` (valido, assente, in attesa, fallito, scaduto, revocato o da rinnovare) e `documento`, cioè l'ultimo PDF privacy archiviato anche se non più riutilizzabile; `storico_cliente.html` li usa per badge e download dedicato senza leggere direttamente la tabella protetta. Senza il parametro il wizard mantiene response e singola query originarie.
- `richiedi-otp-privacy.js` (POST) — richiede `consenso_marketing` booleano esplicito, accetta cellulari italiani di 9 o 10 cifre (incluse numerazioni legacy) e li normalizza in E.164, genera OTP 6 cifre, salva hash SHA256+salt random e invia SMS via Smshosting. Rate-limit 3 invii/ora per `anagrafica_id` + cooldown 60s tra invii. Invalida automaticamente i record `pending` precedenti dello stesso cliente. Richiede `SMSHOSTING_API_KEY`, `SMSHOSTING_API_SECRET`. Se `SMSHOSTING_SIMULATE=true` non invia davvero, logga e ritorna id fittizio (utile per dev/test).
- `verifica-otp-privacy.js` (POST) — `{consenso_id, otp}`. Re-hash dell'OTP inserito e confronto. Max 3 tentativi (poi `stato='fallito'`). Se OK genera il PDF digitale v6 con entrambe le opzioni marketing, una sola marcata, scelta nel riquadro probatorio ed evidenze reali (cellulare, invio/conferma, esito/tentativi, IP, user agent, hash SHA256, ID SMS), upload su bucket `consensi-privacy`, segna `stato='confermato'` + `valido_fino_al = now()+24 mesi` + `informativa_hash`.
- `genera-pdf-consenso-cartaceo.js` (GET) — `?anagrafica_id=<uuid>&consenso_marketing=true|false`. Stream binario del modulo v6 **precompilato in modalità cartacea**: una sola pagina A4, bianco e nero, corpo 10 pt, due colonne per l'informativa, dati/dichiarazioni/firma a larghezza piena e scelta marketing già marcata. Rifiuta la richiesta se la scelta manca.
- `upload-consenso-cartaceo.js` (POST multipart busboy, max 20 MB) — riceve la scansione PDF del modulo firmato e richiede l'esito marketing `true|false` riportato sul foglio. Calcola SHA256, carica nel bucket `consensi-privacy` e crea il record `modalita='cartaceo'`, `stato='confermato'` (no OTP).
- `_lib/mailer.js` — helper SMTP Gmail + template DB + log
- `_lib/require-auth.js` — helper auth: valida JWT Supabase nell'header `Authorization: Bearer <token>`, ritorna `{ok, user, profilo}` o `{ok:false, status, error}`. Supporta opt `adminOnly: true` per richiedere `ruolo='admin'`. Usare in TUTTE le nuove functions
- `_lib/smshosting.js` — wrapper REST API Smshosting per invio SMS transactional. Espone `sendOtpSms({to, otp})`, `normalizeMobileNumber(raw)`, `generateOtp(6)`. `normalizeMobileNumber` accetta cellulari italiani nazionali di 9–10 cifre con iniziale `3`, oltre ai numeri già in formato E.164, e restituisce sempre `+39...` per quelli italiani. Auth HTTP Basic. Endpoint `https://api.smshosting.it/rest/api/sms/send`. Timeout 12s. Modalità simulazione tramite env `SMSHOSTING_SIMULATE=true`. Vedi `docs/SMSHOSTING_SETUP.md` per il setup account.
- `_lib/privacy-config.js` — fonte unica delle due versioni informative correnti: `v6_2026_07_26` cartacea e `v6_2026_07_26_dig` digitale OTP. Espone anche l'elenco accettato dal dedupe/backend.
- `_lib/pdf-consenso.js` — generatore `pdfkit` con due template: cartaceo v6 su una pagina A4 monocromatica e digitale v6 `_dig` su tre pagine con layout storico. La ragione sociale del Titolare è `KONA TECH SRL`. Finalità, basi giuridiche, conservazione e perimetro marketing sono equivalenti. Entrambe le varianti mostrano ACCONSENTO e NON ACCONSENTO con una sola scelta marcata; il digitale la ripete nel riquadro probatorio e descrive il flusso OTP reale. Esporta `{buffer, hash, informativaVersione}`.
- `_lib/pdf-subentro.js` — generatore `pdf-lib` con `pdf-subentro-coordinates.json`, modelli in `_templates/subentri/`, regole pure da `js/subentri-core.js`. Da 1 a 100 numeri, quattro per pagina, dati comuni ripetuti, firme vuote, maiuscolo nero. Mortis causa ammette al massimo quattro numeri e aggiunge il primo foglio compilato di `dichiarazione-notorieta.pdf` dopo la pagina WindTre. Metadati fissati al timestamp della bozza rendono identici i PDF nei retry.
- `_lib/pdf-disdetta.js` — generatore deterministico `pdf-lib` del Compilatore disdette. Carica i quattro template inclusi in `_templates/disdette/`, valida i dati, disegna testo e spunte a coordinate fisse, mantiene la firma vuota e restituisce un singolo PDF A4. Non usa OCR né API AI.
  I template sono dichiarati anche in `netlify.toml` tramite `included_files`; il resolver deve supportare sia il layout sorgente (`_lib/../_templates`) sia quello appiattito da Netlify/esbuild (`functions/_templates`). Non basarsi su un unico `__dirname/../_templates`, perché in produzione risolverebbe erroneamente `/var/task/netlify/_templates`.
- `_lib/score-integrity.js` — parser stretto dei punteggi catalogo e verifica condivisa dei quattro componenti, dei totali gara/extra e delle colonne legacy. Usato sia alla creazione sia in Verifica Contratti.
- `_lib/kona-ai-guardian.js` — prompt, Structured Outputs, fallback di raccolta, analisi proprietario, codici `KG-*` e notifica Telegram. Le istruzioni vietano di fingere accesso a repository/log/database e richiedono approvazione per le azioni successive.
- `_lib/telegram.js` — client REST Telegram, download vocali max 25 MB e trascrizione OpenAI `gpt-transcribe`. Token e chiavi restano esclusivamente nelle env vars Netlify.

### 3. Database (Supabase Postgres)

~80 tabelle. Project ref produzione: `lbgwamhjkjjfwgusafbi`. La configurazione pubblica di produzione e' in `scripts/build-static.js`; quella staging arriva soltanto dalle env Netlify e viene materializzata in `dist/js/config.js`.

Le migration Guardian additive `065`–`068` sono applicate sul production `lbgwamhjkjjfwgusafbi`; la migration `20261005110504_guardian_owner_conversation.sql` aggiunge la memoria Telegram ed e' applicata e verificata il 05/10/2026. Nessuna tabella Call Center modificata.

---

## Mappa Supabase per dominio

### Monitor negozio — migration applicata05/11/2026

Revisione18–19/11 applicata/riletta come20261119123037:
`20261118223737_monitor_diretto_supabase.sql`, solo
schema `mirox_monitor_privato` e funzioni, senza nuove tabelle/trigger/policy.
RPC pubblica `mirox_monitor_leggi(text,text)` INVOKER, funzione privata DEFINER
con controllo capability256bit/stato/negozio e allowlist campi; mai user_metadata
o privilegi operatore. Fingerprint MVCC/hash proiezione, risposta invariata senza
righe; giorno/mese server Rome. Heartbeat dispositivo5min. Nessun grant sulle
sorgenti o modifica a CC/anagrafica. Impronte strutture/RLS/grant/trigger/funzioni
precedenti e advisor invariati;87/88tabelle identiche, solo checkpoint del cron
Guardian variato durante la finestra. Collaudo anon/privacy/cache/revoca in
transazione annullata,0dispositivi test persistenti. Pubblicato19/11 con
`bcf2009`, Netlify6afeed2cc8e8a2b629369ea0; CI44526065285 Linux/Windows verde
873test, mock QA corretto in0138569 senza deploy aggiuntivo. HTTP12asset/ZIP25file/
SHA/PrettyURL/API401–403/preflight RPC verificati. Reinstallazione sul PC ancora
da eseguire: il vecchio helper continua a chiamare Netlify fino alla sostituzione.

`database/20261105123113_monitor_kpi_dispositivi.sql`: mirox_monitor_dispositivi
(nome/negozio/stato/hash-token/hash-codice/scadenza/autore/timestamp),
mirox_monitor_audit append-only e mirox_monitor_rate. RLS ON, PUBLIC/anon/
authenticated revocati; service_role solo privilegi necessari. RPC INVOKER
mirox_monitor_amministra/associa/limita, search_path vuoto, EXECUTE service-only;
codice15min monouso, associazione/revoca con audit atomico, retry idempotente,
rate20/15min e cleanup opportunistico24h. Profili letti per admin senza FK o
modifiche; nessun oggetto legacy CC alterato. Applicata20261105131100,
profili/appuntamenti/RPC/policy/trigger legacy identici per impronta;
WARN/ERROR advisor invariati, sole3INFO attese RLSdenyclient senza policy.
Nessun dispositivo/audit/rate creato. Seconda migration sorgente20261105131304
monitor_privilegi_service_role applicata20261105131331 restringe ALL ereditati dai default
Supabase: audit append-only, dispositivi senza DELETE/TRUNCATE, solo nuovi
oggetti e nessun cambio globale. QA isolata50check con default production.


### Personale / planning (locale29/10, migration production20261029210434 applicata)

Migration applicata production20261104220255, sorgente `database/20261104214454_cc_disponibilita_planning.sql`: nuova RPC INVOKER/service-only `mirox_cc_slot_disponibili_v1(date)` interseca il risultato originale `get_slot_disponibili(date)` con la presenza approvata; schema non esposto `mirox_cc_privato`, helper puro INVOKER e trigger aggiuntivo `trg_mirox_cc_planning` su INSERT/UPDATE data/ora/durata/stato di `appuntamenti`. Solo il trigger e' DEFINER (search_path vuoto, nessun EXECUTE ai client, controllo auth.uid/profilo per i chiamanti authenticated/anon) per applicare il vincolo anche ai client legacy senza esporre planning privati. SHARE lock su `personale_planning_mesi` serializza il controllo finale con pubblicazioni/salvataggi e primo inserimento mensile; nessuna RPC/policy/colonna esistente sostituita. `offsite` opzionale nel JSON del giorno, default false, conserva ore/PDF e resta nella sola vista Admin.90verifiche SQL sintetiche e133confronti sul replay read-only reale,648test e DOM verdi. Conferma esplicita tabella condivisa ricevuta04/11; applicazione verificata, privilegi corretti e impronte dati/RPC/policy/trigger storici identiche. Fonte operativa `docs/PLANNING_PERSONALE.md`.

`personale_planning_config` (singleton versionato, roster/orari/account), `personale_planning_mesi` (bozza e snapshot pubblicato distinto, versione CAS), `personale_planning_audit` (autore/azione/versione). RPC nuove INVOKER/service-only `personale_salva_config` e `personale_salva_mese`: admin attivo riletto e audit atomico. RLS ON, privilegi PUBLIC/anon/authenticated revocati; accesso esclusivo via `gestisci-planning` con autorizzazione Admin o proprieta' del singolo pubblicato. Migration `database/20261029200010_personale_planning.sql`, nessun FK/schema/policy/trigger/RPC delle tabelle condivise modificato.


### Permessi pagine Mirox (separati dal CC, migration sorgente 20261027221833, production 20261027224328 applicata)
- `mirox_pagine`: catalogo canonico, lettura autenticata; modifiche solo service_role.
- `mirox_permessi_utente`: PK `utente_id` FK a profili, mappa booleana `pagine`, versione e data aggiornamento. Browser legge solo la propria riga (admin tutte), nessuna scrittura.
- `mirox_permessi_audit`: append dei salvataggi con autore, destinatario e prima/dopo, indice utente/data; accesso solo backend.
- `mirox_salva_permessi_pagine(uuid,uuid,jsonb,bigint)`: nuova RPC SECURITY INVOKER/service-only con controllo admin, lock e audit nella medesima transazione. Lookup RLS `mirox_private.can_pages(text[])` SECURITY DEFINER, identita auth.uid vincolata, search_path vuoto e schema non esposto.
- Policy AS RESTRICTIVE sulle sole risorse vendita e bucket correlati; non sostituiscono le policy permissive esistenti. `profili`, tabelle/RPC/RLS CC e anagrafica restano invariati. Dettagli/rollout: `docs/PERMESSI_PAGINE.md`.

### Anagrafica & Auth (condiviso)
- `profili` — utenti CRM, `ruolo` IN ('admin','operatore'), `pagine_accessibili` jsonb per ACL Call Center, `alias_di` self-FK opzionale verso il profilo canonico. Il backfill alias usa `applica_alias_backfill_v2(uuid)` (migration `053`), SECURITY DEFINER con controllo `ruolo='admin'`; la v1 viene chiusa al client dalla migration post-deploy `054`.
- `anagrafica` — cliente unificato, `cf_piva` UNIQUE, `cluster` operativo condiviso (`Consumer`/`Business`; i passaporti cluster vendita `Turista` vengono salvati qui come `Consumer`). Colonna `email` (text, NULL ammesso a livello DB; obbligatoria lato wizard solo per `Consumer`/`Business`). RPC `cerca_o_crea_anagrafica(p_..., p_email)` UPSERT. Migrations `057` + `059`: consolidate 8 duplicazioni certe da identificativi fiscali/import errati e dal doppione tecnico `TEST`/`test`, spostando tutte le FK e conservando ogni record eliminato in `vendita_log_modifiche`; le omonimie con CF/P.IVA validi distinti restano separate. Migration `070`: trigger `trg_anagrafica_normalizza_localita` su INSERT/UPDATE di Comune/Provincia, limitato a normalizzazione sintattica non bloccante (maiuscole, spazi, apostrofi, entità HTML), così resta compatibile con ogni sorgente legacy. Migration `071`: bonifica una tantum di 1.094 località deterministiche, elimina soltanto la riga isolata `ALTEDO` e conserva lo storico delle due anagrafiche con località non determinabile azzerando Comune/Provincia; le 119 sigle provinciali correnti in conflitto non vengono sovrascritte.
- `anagrafica_codici_cliente_windtre` — piu codici testuali per anagrafica, PK (anagrafica_id,codice_cliente), RLS ON e registro append-only via backend. Migration `20261027220802` applicata; nessun backfill. CHECK ampliato ai punti con migration production `20261113090516` (sorgente `20261113090317_codici_cliente_windtre_punti.sql`), poi punto iniziale `20261113090903` (sorgente `20261113090800_codici_cliente_windtre_punto_iniziale.sql`);80righe/RLS/grant invariati.
- `mirox_comuni_istat` — catalogo server-only di 7.893 comuni italiani aggiornato al 21/02/2026 (codice ISTAT, denominazione maiuscola, sigla/nome provincia e regione). RLS attiva, nessun grant `anon`/`authenticated`, indice prefix su `nome`; la Function lo usa per autocomplete e validazione senza esporlo al browser.
- `mirox_anagrafica_localita_audit` — audit server-only creato dalla migration `071`: conserva prima/dopo delle 1.094 correzioni e lo snapshot completo recuperabile dell'unica anagrafica eliminata. RLS attiva senza policy browser; `service_role` dispone della sola lettura esplicita. Non ha FK verso `anagrafica`, così lo snapshot di una cancellazione resta disponibile.

### Call Center (condiviso, gestito dall'altro progetto)
- `chiamate`, `appuntamenti`, `blacklist`, `orari_standard`, `blocchi`, `slot_bloccati`, `impostazioni`
- `call_center_lead_outbound` + `_chiamate` + `_attivita` + `_import` — outbound business con dedupe (`dedupe_key` UNIQUE), normalizzazione testo/telefono/email
- RPC chiave: `crm_can_access_page(text)`, `crm_normalize_*`, `crm_import_call_center_lead_outbound_batch`

### Vendita (focus di questo progetto)
- `vendita_note_contratto` — storico append-only delle annotazioni per contratto, autore login/nome snapshot/data DB. RLS senza grant browser; SELECT/INSERT service_role e action Verifica Contratti get_note_contratto/add_nota_contratto, UUID idempotente. FK contratto ON DELETE CASCADE, indice contratto/data/id, nessun backfill o modifica ai contratti. Migration sorgente `20261116163541_note_contratto.sql`, applicata20261116172228.
- Reload Forever (13/11/2026): `vendita_contratti.reload_forever_gestione` text nullable, Mantieni attiva/Richiedi disattivazione solo con flag true e categoria Mobile/Customer Base; NULL storico senza backfill. Migration sorgente `database/20261113100628_reload_forever_gestione.sql`, live `20261113101528`, dati/RLS/grant/trigger preesistenti invariati.
- Assicurazione impianti Luce e Gas (12/11/2026): `vendita_contratti.assicurazione_impianti` boolean nullable, true=Sì/false=No, NULL=non rilevata nello storico o categoria diversa da Energia. CHECK limita i valori non null a `categoria_snapshot='Energia'`. Migrazione sorgente `database/20261112214904_vendita_energia_assicurazione_impianti.sql`, applicata/riletta production come `20261112215514`; 2860 contratti preesistenti identici per impronta, RLS/grant/trigger e advisor invariati. Nessuna tabella condivisa CC modificata.
- Verifica automatica **modalità collaudo**: `vendita_verifica_config`, `vendita_verifiche`, `vendita_verifica_csv`, `vendita_verifica_esecuzioni`, `vendita_verifica_documenti`, `vendita_verifica_notifiche`; RLS server-only e RPC nuove INVOKER. Migration20261027172616 applicata/riletta27/10, default collaudo. Nessuna tabella condivisa CC modificata.
- `vendita_stati_verifica_manuale` — esiti manuali per contratto. Migrazione11/11 `20261111133257` aggiunge motivo e versione, lettura RLS Verifica Contratti e RPC INVOKER service-only con motivazione obbligatoria sul rosso e concorrenza sulla revisione.
- `vendita_categorie` — Mobile, Fisso, Energia, Allarmi, Customer Base, Assicurazioni
- `vendita_offerte` — `cluster_cliente`, `punteggio_gara`, `punteggio_extra_gara`, `abilita_dispositivo`, `abilita_switch_sim`
- `vendita_opzioni` — `punti_base`, `punti_extra_piva`
- `vendita_reload` — top-up. **Catalogo dismesso dal 2026-06-26** (vedi "Note operative consapevoli"). Tabella + colonna FK `vendita_contratti.reload_id` conservati per dati storici.
- `vendita_offerte_opzioni`, `vendita_offerte_reload` — link N:M. `vendita_offerte_reload` dismesso col catalogo Reload (vedi sopra)
- `vendita_pratiche` — `origine_pratica`, `stato_pratica`, `nome_cartella_storage`, `storage_base_path`
- `vendita_contratti` — riga venduta con snapshot + punteggi server-side + `stato_controllo`. Migration `058`: tre CHECK validati impongono coerenza tra componenti, totali gara/extra e colonne legacy; `trg_vendita_contratti_audit_punteggi` registra ogni INSERT e ogni variazione futura dei quattro componenti in `vendita_log_modifiche`. Migration `060`: ripristina il bonus 0,5 su 3 Assicurazioni Annuali residue del vecchio bug di verifica. Migration `061`: ripristina ID/nome opzione Iliad su 7 Mobile il cui punto era già corretto, con evidenza PDA. **Codice Rivenditore** (`codice_rivenditore`, migration `050`): text NOT NULL DEFAULT `'9001415852'` CHECK IN (`'9001415852'`,`'9000822241'`). Identifica il punto vendita di inserimento: `9001415852` = Legnago (negozio principale), `9000822241` = Cerea. Il wizard deve propagare sempre il valore dal draft al payload `buildInvioPayload`; se lo omette il backend applica il default Legnago e falsifica il punto vendita. Filtra Dashboard Pezzi Day by Day e Avanzamento Mensile (Legnago, con FISSI Standard anche Cerea dal 08/10/2026); Gare Individuali conteggia entrambi salvo perimetro della gara mensile (Assicurazioni ottobre solo Legnago). Indice `idx_vendita_contratti_codice_rivenditore`.
  Correzione31/10: migration `20261031122329_reinserimenti_fisso.sql` aggiunge `reinserimento_fisso_finalizzato` e indice UNIQUE parziale sull'origine, piu trigger INVOKER `trg_vendita_finalizza_reinserimenti_fisso` su `vendita_pratiche` che rende atomici invio, KO origine e flag. Backfill dei reinserimenti Fisso gia inviati, audit in `vendita_log_modifiche`; RLS/ACL e tabelle CC invariate. Applicata production31/10 come `20261031123549`; backfill3flag, nessun cambiamento a stati KO preesistenti, verifiche o notifiche.
- `vendita_documenti`, `vendita_documenti_regole`, `vendita_compensi_regole`, `vendita_log_modifiche`. Migration `053`: UNIQUE `(storage_bucket, storage_path)`; migration post-deploy `054`: INSERT/DELETE documenti soltanto via backend.
  Identita per contratto (05/10/2026): un record e un percorso Storage indipendente per ogni riga, senza modificare schema/RLS. Bonifica da luglio con `scripts/backfill-identita-contratti.js`, report privati e verifica SHA256; il riuso da altre pratiche richiede consenso del proprietario e corrispondenza esatta di `anagrafica_id`.
- `vendita_consensi_privacy` — registra presa visione dell'informativa CRM e consenso promozionale opzionale (migration 034; durata originaria 48 mesi ridotta e clamped a 24 mesi dalla migration 055). Modalità `otp_sms` o `cartaceo`, stato workflow (`pending`/`confermato`/`scaduto`/`fallito`/`revocato`), OTP hash+salt+scadenza+tentativi, audit IP/UA, snapshot anagrafica jsonb, `valido_fino_al`, `pdf_storage_path` privato. I ricontatti di servizio sulla pratica specifica non dipendono dal consenso marketing.
- Moduli operativi: `vendita_apri_chiudi`, `vendita_switch_sim`, `vendita_ordini_smartphone`, `vendita_simulatore_protecta`

Identificazione PDA (rilascio27/10, migration `20261027110402_vendita_codice_pda_mobile.sql` applicata e verificata): `vendita_contratti` riceve `codice_contratto`, `costo_offerta_mensile`, `portabilita`, `numero_telefono`, `numero_provvisorio`, `numero_mnp`, `operatore_provenienza`. Codice maiuscolo senza spazi, UNIQUE globale; tutti i nuovi campi nullable per compatibilita storico. CHECK importo/telefoni/coerenza MNP. Nuovi trigger INVOKER `vendita_pda_sync_fisso` e `vendita_pda_sync_controllo_fisso` coordinano il codice con il controllo Fisso solo per contratti tracciati; storico non riscritto. Nessuna nuova policy o tabella/RPC CC.

Professional Cloud28/10: `vendita_contratti` aggiunge `professional_cloud` e `professional_cloud_gestione`, nullable per storico, CHECK di coerenza e scope Mobile/Fisso Business. Migration `20261028085821` applicata; nessun nuovo trigger/RLS/RPC o campo anagrafico. Estensione vincolo `20261028091505` applicata per Fisso Business.

### Applicazioni
- `segnalazioni_mobile_richieste` — registro server-only delle aperture Mobile, Fisso e Customer Base, snapshot/hash/autore e ID Segnalazione prenotato, lease2min; RPC INVOKER `prepara_segnalazione_mobile`/`completa_segnalazione_mobile` service-only, nessun accesso browser. Migration sorgente `20261114090437_segnalazioni_mobile.sql`, applicata20261114092756; Segnalazioni e bucket esistenti conservati.
- `subentri_generati` — archivio server-only del Compilatore Subentri (migration `20261018180938_compilatore_subentri.sql`, applicata il 18/10/2026). Bozza immutabile per operatore con manifest allegati, SHA256 richiesta e snapshot. Migration `20261018184140_subentri_modalita_compilazione.sql` aggiunge `modalita_compilazione` (`invia_pratica` default per lo storico, oppure `standard`): CHECK manifest 3–12 file per invia_pratica, array vuoto per standard. La migration `20261121083215_subentri_privato_mortis_causa.sql`, applicata il 22/11 come `20261122104944`, ammette i quattro nuovi tipi Mobile, CF cedente privato, P.IVA e ragione sociale del cessionario Microbusiness e flag mortis causa. Manifest Invio 2–8 file tra privati ordinari, 4–12 per Privato a Microbusiness mortis causa, 4–12 tra Microbusiness ordinari, 5–12 tra Microbusiness mortis causa e 3–12 negli altri casi. PDF mortis di due pagine. Il tipo 1928 richiede 3–12 allegati, ammette solo bozza/archiviato e non memorizza identificativi cliente, numeri o PDF generato. `finalize` applica la modalità salvata e verifica i documenti previsti prima dello stato `generato` per i moduli o `archiviato` per 1928. Storico globale autenticato senza snapshot/documenti nel listing; PDF e allegati tramite signed URL della Function. Nessun grant browser né FK/trigger/RPC sulle tabelle CC condivise.
- `malpractis_generati` — registro server-only dei PDF ASK, dati validati e hash richiesta/PDF, autore e path privato; RLS senza grant browser, solo SELECT/INSERT service_role. Migration `20261113111030_malpractis_storico.sql`; signed URL e duplicazione soltanto da `gestisci-malpractis`.
- `disdette_generate` — indice server-only dei PDF creati dal Compilatore disdette (migrations `063` + `064`). Conserva tipo modulo, identificativi dello storico, numero cessato, snapshot JSON dei dati validati, path/hash/versione del PDF e operatore. Lo snapshot serve esclusivamente alla duplicazione nello stesso cluster e non viene mai incluso nell’elenco storico. Nessun grant a `anon` o `authenticated`; tutte le operazioni passano da `gestisci-disdette` con service role.

### KONA AI Guardian
- `kona_ai_incidenti` — registro server-only migration `065`, esteso dalla `066` con `tipo_richiesta IN ('problema','miglioria')`: codice progressivo `KG-*`, stato/priorita', reporter, contesto minimo, riepilogo AI/risoluzione e scadenza dettagli tecnici a 90 giorni.
- `kona_ai_messaggi` — cronologia per incidente dei canali `crm`, `telegram`, `guardian`, `codex`, `sistema`; nessun accesso browser diretto.
- `kona_ai_approvazioni` — audit di analisi, patch, test, rilascio e archiviazione autorizzati dal proprietario.
- `kona_ai_esecuzioni` — migration `067` con estensione additiva `068`, registro server-only delle esecuzioni Guardian/Codex: tipo di fase (`analisi_codex`, `analisi_automatica`, `scansione_migliorie`, `prepara_patch`, `test_staging`, `rilascio_produzione`), stato, workflow, commit, branch, pull request, heartbeat, timeout ed esito. Un indice parziale impedisce due esecuzioni attive dello stesso tipo sulla stessa richiesta; nessun grant diretto a `anon`/`authenticated`.
- `kona_ai_eventi_tecnici` — migration `068`, eventi tecnici già sanitizzati con retention 30 giorni. Il collector non accetta form, body, allegati, token o dati anagrafici; nessun grant diretto a `anon`/`authenticated`.
- `kona_ai_segnali` — migration `068`, aggregati deduplicati per fingerprint/ambiente/release. Contiene soglie, priorità, conteggi, stato, incidente collegato e cooldown delle notifiche.
- `kona_ai_notifiche` — migration `068`, outbox server-only Telegram con chiave anti-duplicazione, tentativi, backoff e dead-letter dopo otto fallimenti.
- `kona_ai_observer_checkpoint` — migration `068`, checkpoint e budget giornaliero dell'Observer per ambiente e tipo di scansione.
- `kona_ai_vocali_jobs` — migration `20261006190000_guardian_voice_jobs.sql`: update/file ID, incidente acquisito alla ricezione, trascrizione e risposta/checkpoint, lease, retry e stato della consegna. RLS attiva senza grant browser; unico job in corso per owner. Isolata dal CRM/Call Center.
- `kona_ai_telegram_sessioni` — associa il solo `chat_id` proprietario all'incidente attivo, conserva l'ultimo `update_id` Telegram per dedupe e, dopo la migration timestamp applicata il 05/10/2026, gli ultimi 30 messaggi di conversazione.

### Post-Vendita
- `post_vendita_dispositivi_comodato` — codice generato da RPC `genera_codice_comodato()`
- `post_vendita_gestione_rimborsi` — codice da RPC `genera_codice_rimborso()`. Dalla migration `056` le scritture e la RPC sono server-only: gli operatori usano `gestisci-operazioni-post-vendita`, mentre la creazione manuale è esclusivamente admin.
- `post_vendita_controllo_fissi` — riepilogo/esiti Fisso dopo Verifica Contratti. Nuove conferme complete entrano direttamente In Attivazione; Da completare conservato per compatibilita/storico, nessun secondo form. Quattro dati sul contratto: tecnologia_fisso/professional_box/codice_cliente_fisso/codice_pos_fisso e codice_contratto esistente. Trigger sincronizza le copie e la famiglia tecnologia legacy per report. Numero fisso/attivazione prevista/data attivazione/KO/chat restano postvendita. Admin puo ripristinare Attivo/KO a In Attivazione come prima; fonte completa nella sezione Nuovo flusso Fisso17/11.
- `post_vendita_controllo_lg` — follow-up dei contratti Energia (L&G = Luce & Gas, nome user-facing del modulo) dopo conferma in Verifica Contratti. Popolata in automatico dal trigger `trg_vendita_contratti_to_controllo_lg` su UPDATE `vendita_contratti.stato_controllo` quando un contratto Energia passa a `controllato`. I dati contratto/cliente sono letti dai join con `vendita_contratti` (`numero_contratto_energia`, `pod_pdr`, `ex_fornitore`, `operatore_id`) e `anagrafica`. L'upload CSV aggiorna `stato`, dettagli rifiuto e audit CSV. Migration `062`: `stato_origine`, flag `esito_manuale_bloccato`, motivazione/data/admin dell'esito manuale e audit dello sblocco; CHECK di coerenza + trigger DB impediscono agli operatori di creare/rimuovere il blocco o sovrascrivere una riga protetta.
- `post_vendita_controllo_assicurazioni` — follow-up dei contratti Assicurazioni, dal 30/11 avviato all’invio. Popolata in automatico dal trigger `trg_vendita_contratti_to_controllo_assicurazioni`. Dati di display dal join con `vendita_contratti` (`nome_offerta_snapshot`, `modalita_pagamento_assicurazione`, `ricorrenza_assicurazione`, `operatore_id`) e `anagrafica`. **Stato** (migration 033): colonna `stato` text NULL CHECK IN (`OK`,`KO`), default NULL. Dropdown in `controllo_assicurazioni.html` per scegliere l'esito (l'operatore lo seleziona quando ha l'esito; NULL = ancora da valutare, mostrato come "—"). `KO` rende il contratto candidato a essere padre di un reinserimento (vedi "Reinserimento contratti" in Regole di business). Audit: `stato_cambiato_at`, `stato_cambiato_da`.
- `post_vendita_controllo_allarmi` — follow-up dei contratti Allarmi, dal 30/11 avviato all’invio. Popolata in automatico dal trigger `trg_vendita_contratti_to_controllo_allarmi`. Dati di display dal join con `vendita_contratti` (`nome_offerta_snapshot`, `modalita_pagamento`, `operatore_id`) e `anagrafica`. Valori di `stato` `In Attivazione` (mostrato In Attesa), `OK` e `KO`. `In Attivazione` è il default e, come `KO`, rende il contratto candidato a un reinserimento. Con `OK` il CHECK richiede `data_attivazione` di tipo `date`. Audit tramite `stato_cambiato_at` e `stato_cambiato_da`.

### Trasversali
- `segnalazioni` (+ `segnalazioni_backup`)
- `ticket` — badge in dashboard quando `stato='Da gestire'`
- `email_template` (con `{{placeholder}}`), `email_log` (`status` IN sent/error)
- `mirox_target_sessioni` / `mirox_target_jobs` — migration `20261005185700`: memoria, lease serializzazione e coda Target con dedupe/checkpoint. RLS e grant solo service role; applicata al production il 05/10/2026.
- `dashboard_righe_giornaliera` — config righe dashboard custom
- `mirox_public_rate_limits` — contatori temporanei del rate limit pubblico; fingerprint IP solo come SHA256, RLS attiva, nessun grant `anon`/`authenticated`. Scrittura/lettura tramite RPC service-role `mirox_public_rate_limit_v1` (migration `055`)

### RPC prenotazione pubblica (migration 055)
- `public_prenota_appuntamento_v1(...) RETURNS text` — RPC additiva service-role-only. Serializza lo stesso timestamp con advisory lock, richiama `get_slot_disponibili` e inserisce l'appuntamento nella stessa transazione. Non modifica la RPC legacy né la tabella condivisa.

### Viste
- `vw_elenco_chiamate_unificate`, `vw_rilavorazione_ricontatti_unificata` — UNION standard + outbound
- `view_vendita_dashboard_giornaliera` / `_mensile` — aggregati `vendita_contratti`
- `storico_cliente` — **dal 2026-06-20 estesa con 4 UNION CC** (totale 12): tipi `ordine_smartphone`, `dispositivo_comodato`, `rimborso`, `apri_chiudi_vecchio`/`_nuovo`, `switch_sim_attuale`/`_rientro`, `contratto_vendita`, + nuovi `chiamata_cc`, `chiamata_cc_outbound`, `appuntamento_cc`, `blacklist`. Schema invariato (`anagrafica_id`, `tipo`, `record_id`, `riferimento`, `data_op`, `stato`, `descrizione`, `operatore_nome`). Definizione in `database/024_storico_cliente_extend_call_center.sql`. La scheda cliente mostra inoltre l'esito privacy calcolato da `check-consenso-privacy` e consente di scaricare l'ultimo modulo privacy archiviato dal bucket privato `consensi-privacy`.

### RPC derivazione origine pratica (dal 2026-06-20, rilassata 2026-06-24)
- `vendita_deriva_origine(p_anagrafica_id uuid) RETURNS jsonb` — usata dal wizard Upload Contratti per pre-compilare `origine_pratica`. Output: `{origine_pratica, evento_tipo, evento_id, descrizione}`. Priorità:
  1. **Appuntamento confermato non gestito** (presentato IS NULL OR 'si') per anagrafica, con `data_ora` tra oggi e oggi+30gg → `appuntamento_callcenter`. Include sia "oggi" sia "cliente arrivato in anticipo per appuntamento futuro" (la descrizione lo segnala)
  2. **Chiamata** `passa_in_negozio`/`passa_a_cerea` per anagrafica negli ultimi 10gg, con `passaggio_stato <> 'chiuso'` (quindi `in_attesa` o `passato`) → `contatto_callcenter_entro_10_giorni`. Rilassato per coprire il caso in cui l'operatore CC non ha ancora cliccato "Presentato" in Rilavorazione ma il cliente è già passato
  3. Default → `spontaneo`
  - Migration 026 (versione iniziale) + 027 (rilassamento + trigger auto-chiusura)

### Auto-chiusura eventi CC su nuova pratica (dal 2026-06-24, fix B1)
**ATTENZIONE**: il vecchio trigger DB `trg_vendita_pratica_auto_chiudi_cc` è stato **DROPPATO** in migration 028. Motivo: scattava su INSERT pratica PRIMA della creazione contratti, lasciando appuntamenti annullati orfani in caso di rollback. La logica è stata spostata nel backend Netlify per essere eseguita solo dopo successo completo.

- **RPC** `vendita_chiudi_eventi_cc_per_pratica(p_anagrafica_id uuid, p_pratica_id uuid) RETURNS jsonb` — chiamata dall'action `finalize` di `crea-vendita-pratica-carrello.js` solo DOPO che pratica, contratti, PDA e tutti i documenti restanti sono stati caricati. Fino ad allora la pratica resta `stato_pratica='bozza'`; se un upload fallisce l'action `rollback_upload_failure` la elimina senza toccare gli eventi CC. Ritorna `{appuntamenti_annullati, chiamate_chiuse, skipped}`. Best-effort: un errore RPC diventa warning ma non annulla la pratica già finalizzata.
- Logica identica al vecchio trigger:
  - **Annulla** `appuntamenti` con `stato='confermato'` AND `presentato IS NULL` AND `data_ora >= ieri` → `stato='annullato'` + `motivo_modifica='Chiuso automaticamente: cliente passato in anticipo, pratica vendita <uuid>'`. Lascia stare `presentato='si'` (vanno esitati in "Esiti Appuntamenti") e `presentato='no'` (restano per "Rilavorazione → Non Presentati")
  - **Chiude** `chiamate` con `rilavorazione_stato='da_lavorare'` OR `passaggio_stato='in_attesa'` → `rilavorazione_stato='completato'` + `passaggio_stato='chiuso'` (solo se era `'in_attesa'`)
  - Anti-rollback safety: verifica che la pratica esista davvero prima di operare
- Migration: `database/027` (introduce funzione + trigger originale) + `database/028` (rimuove trigger, mantiene funzione + nuova variante con pratica_id)

### Indici performance RPC (dal 2026-06-24)
- `idx_appuntamenti_anagrafica_stato_data` — `(anagrafica_id, stato, data_ora) WHERE anagrafica_id IS NOT NULL` — usato da `vendita_deriva_origine` livello 1
- `idx_chiamate_anagrafica_esito_data` — `(anagrafica_id, esito, data_ora DESC) WHERE anagrafica_id IS NOT NULL` — usato da `vendita_deriva_origine` livello 2
- `idx_chiamate_anagrafica_rilavorazione` — `(anagrafica_id) WHERE anagrafica_id IS NOT NULL AND (rilavorazione_stato='da_lavorare' OR passaggio_stato='in_attesa')` — usato da `vendita_chiudi_eventi_cc_per_pratica`

### Wizard: pass-through evento origine al backend
Il wizard Upload Contratti, al submit, passa `pratica.appuntamento_id` e `pratica.chiamata_id` valorizzati con `runtimeState.origineAutoRilevata.evento_id` (solo se l'operatore non ha overridato l'origine auto-rilevata). Le colonne FK su `vendita_pratiche` esistono già da schema legacy e vengono ora effettivamente riempite per il flusso CC.

### Trigger auto-link anagrafica (dal 2026-06-20)
- `trg_chiamate_auto_link_anagrafica` — `BEFORE INSERT OR UPDATE OF cf_piva ON chiamate`: se `anagrafica_id` NULL e `cf_piva` non vuoto, fa lookup su `anagrafica` (UPPER+TRIM match) e popola `anagrafica_id`. Non sovrascrive mai un valore esplicito
- `trg_appuntamenti_auto_link_anagrafica` — stessa logica su `appuntamenti.codice_fiscale`
- Backfill già eseguito su 872 chiamate e 9 appuntamenti orfani: ora il 100% delle chiamate e il 99.2% degli appuntamenti hanno `anagrafica_id`. Definizione in `database/025_chiamate_appuntamenti_anagrafica_autolink.sql`

### Storage buckets

Dal 2026-06-24 (migration `029`) i bucket dati clienti sono **PRIVATI**. La lettura ordinaria usa **signed URL** generati lato client con `MiroxStorage.signedUrl(bucket, path)` o `MiroxStorage.openAttachment(bucket, path)` (scadenza default 5 min); i bucket server-only `consensi-privacy`, `disdette-files` e `subentri-files` espongono invece signed URL tramite le rispettive Netlify Functions.

| Bucket | Public | Contenuto |
|---|---|---|
| `contratti-vendita` | privato | PDF dei contratti vendita + documenti identità clienti |
| `segnalazioni-files` | privato | Allegati PDF e immagini di Segnalazioni (JPG/JPEG, PNG, GIF, WEBP, BMP, TIFF, HEIC/HEIF, AVIF; max 20 MB ciascuno) + modelli disdetta in `modelli/<tipo>/` |
| `apri-chiudi-files` | privato | PDF apri/chiudi (cartella per pratica) |
| `switch-sim-files` | privato | PDF switch SIM (cartella per pratica) |
| `comodato-files` | privato | PDF moduli consegna/riconsegna comodato |
| `rimborsi-files` | privato | PDF moduli gestione rimborsi |
| `protecta-files` | privato | PDF preventivi simulatore Protecta |
| `consensi-privacy` | privato | PDF informativa GDPR firmati (OTP o scansione cartaceo). MIME only `application/pdf`, max 20 MB. Naming cartaceo `Privacy_<RagSocSafe>_<CF>_<DD_MM_YYYY>.pdf`; i nuovi PDF OTP aggiungono `_<consenso_uuid>` prima di `.pdf`, con ulteriore suffisso casuale per collisioni. Path `<YYYY>/<MM>/`. Migration 034 |
| `subentri-files` | privato | Moduli cessione Mobile e allegati PDF/JPEG/PNG; max 4 MiB/file. Path `<anno>/<uuid>/subentro.pdf` e `allegati/<documento-uuid>.<ext>`. Nessuna policy browser; signed URL 300 s via `gestisci-subentri`. Migration `20261018180938_compilatore_subentri.sql` |
| `malpractis-files` | privato | PDF ASK Malpractis, max5MiB, path autore/UUID/file; nessuna policy browser, signed URL300s via gestisci-malpractis. Migration20261113111030 |
| `disdette-files` | privato | PDF di recesso generati sui quattro moduli WindTre originali. PDF only, max 5 MB, path `<YYYY>/<MM>/<uuid>/<nome-file>.pdf`. Accesso esclusivo service role; `gestisci-disdette` restituisce signed URL di 5 minuti. Migration 063 |
| `moduli-template` | **pubblico** | Template modulistici (disdetta_fisso_consumer.pdf, ecc.) — generici, leggibili anche da non autenticati |

**Convenzione campi DB**: dopo migration 029 le colonne `cartella_url` / `preventivo_pdf_url` su `vendita_apri_chiudi`, `vendita_switch_sim`, `vendita_simulatore_protecta` contengono il **path** nel bucket (es. `dispositivo_X/file.pdf`), NON più un URL pubblico. I record legacy hanno ancora gli URL completi: il codice di lettura li gestisce entrambi (regex `replace` su prefisso `https://...storage/v1/object/public/<bucket>/`).

**RLS storage** (migration post-deploy `054`): i bucket privati operativi restano leggibili da `authenticated` per signed URL/list. Le policy INSERT/UPDATE/DELETE browser sui sette bucket dati vengono rimosse; le scritture passano esclusivamente da `upload-vendita-documento`, `upload-documento-modulo` o dalle altre functions specializzate con service role. I bucket `consensi-privacy`, `disdette-files` e `subentri-files` sono server-only. `moduli-template` resta l'unica eccezione pubblica/gestibile separatamente.

L'eccezione anon temporanea di `segnalazioni-files` introdotta dalla migration `032` è stata revocata dalla `036`; la `054` rimuove anche le residue policy di scrittura `authenticated` sul bucket.

---

## Flusso vendita end-to-end

1. `index.html` → login Supabase + check `profili.attivo`
2. `dashboard.html` → tab Vendita → card "Upload Contratti"
3. `moduli/upload-contratti-vendita.html` → wizard **5 step** con carrello multi-contratto:
   1. **Categoria + PDA**: Mobile/Customer Base/Fisso richiedono PDF. Analizza con AI legge codice e campi anche dal secondo contratto; Continua senza AI chiede prima il codice manuale. Controllo globale e nel carrello prima di upload staging (`upload-vendita-documento`, `temp_session_id` UUID); duplicato o errore bloccano. Se il codice o il contatto firma mancano, popup manuale. Contatto della prima pratica conservato.
   2. **Anagrafica**: cf_piva (auto-detect cluster CF→Consumer, P.IVA→Business), email, cellulare, ragione sociale, ecc. Pre-compilata se l'OCR ha estratto dati. **Skippato automaticamente dal 2° contratto in poi** (anagrafica gia' nota nella pratica).
   3. **Dati contratto**: offerta/opzione/reload e campi specifici. Codice PDA visibile/correggibile; solo Mobile richiede numerazioni/portabilita e popup di conferma costo mensile base (precompilato se letto). Turista conserva defaults catalogo, mostra solo nuovi dati PDA.
   4. **Firma** (solo per categorie PDA): scelta tra `elettronica` o `cartacea`. Skippato per Energia/Allarmi/Assicurazioni. Il valore finisce in `vendita_contratti.tipo_firma`.
   5. **Documenti cliente**. Mobile, Customer Base e Fisso caricano l’identità e gli allegati applicabili, compreso il permesso per Mobile Consumer VAR extra UE e il contratto firmato per firma cartacea. Energia carica la bolletta. Assicurazioni e Allarmi passano dai dati al carrello. Il PDA originale si carica in staging allo step 1.
   - **Regola multi-contratto**: dopo "Aggiungi un altro contratto" il wizard conserva solo anagrafica e documenti condivisi della pratica; categoria, PDA/input file/cache, stato visivo della drop-zone, firma e campi specifici vengono azzerati. Anche "Aggiungi altro contratto" dal carrello applica lo stesso reset. Non preselezionare mai categoria o PDF dal contratto precedente.
4. Submit "Invia pratica" → **prima del fetch al backend**, il wizard esegue il pre-step **consenso privacy GDPR** (vedi sezione "Sistema consensi privacy GDPR"):
   1. `POST garantisci-anagrafica` con i dati cliente → `anagrafica_id`
   2. `GET check-consenso-privacy?anagrafica_id=...` → se valido, entro 24 mesi e appartenente alle versioni informative v6 correnti, riusa `consenso_id` e procede senza modale
   3. Altrimenti popup di scelta modalità: **OTP via SMS** (Smshosting + 6 cifre + verifica server-side + PDF generato) oppure **modulo cartaceo** (download PDF precompilato + upload scansione firmata)
   4. Risultato: `consenso_id` valido, passato al backend nel campo `pratica.consenso_id`
5. → `POST /netlify/functions/crea-vendita-pratica-carrello`:
   - Upsert `anagrafica` (cerca per `cf_piva`, aggiorna campi vuoti o cambiati, cellulare incluso). Email + cellulare obbligatori (400 se mancanti).
   - **Guard informativa privacy** (migration 034): query `vendita_consensi_privacy` per anagrafica_id con `stato='confermato'`, `informativa_versione` appartenente alle due v6 correnti, `revocato_at IS NULL` e `valido_fino_al > now()`. Se non esiste → errore 400. Se il client ha passato `pratica.consenso_id` verifica anche che corrisponda al record attivo (anti-tampering).
   - INSERT `vendita_pratiche` con `stato_pratica='bozza'`; `operatore_id` deriva dal profilo autenticato, il valore client viene ignorato
   - Back-link: se il consenso non aveva `pratica_id` (caso "appena raccolto"), aggiorna il record con la nuova pratica creata. Se aveva già `pratica_id` (caso riuso in dedupe 24 mesi) lascia il riferimento originale come audit.
   - Calcolo `nome_cartella_storage` = `Contratto_<RAGSOC>_<DD_MM_YYYY>_<id6>`
   - INSERT N × `vendita_contratti` con snapshot categoria/offerta/opzione/reload + punteggi calcolati server-side
   - **Promozione PDA**: per ogni contratto con `pda_temp_path`, sposta il file da `temp/<sess>/` a `<cartella>/contratto_<categoria>.pdf` e crea il record `vendita_documenti` (tipo `contratto`). Dalla seconda occorrenza della stessa categoria usa il suffisso progressivo `_2`, `_3`, ecc.
   - Rollback pratica + documenti Storage se anche un solo contratto o la promozione PDA falliscono
6. Upload PDF restanti (identita/bolletta/SIM) → `POST /netlify/functions/upload-vendita-documento` (multipart):
   - Identita sempre obbligatoria: un solo caricamento crea allegati indipendenti per tutti i contratti della bozza; `finalize` verifica la copertura di ogni riga prima di inviare/chiudere eventi CC.
   - Verifica firma PDF e coerenza `pratica_id`/`anagrafica_id`/`contratto_id`; path e `uploaded_by` sono derivati server-side
   - Upload su bucket `contratti-vendita` in `<YYYY>/<MM>/<cartella_safe>/`
   - INSERT `vendita_documenti`
   - Rollback file su Storage se INSERT DB fallisce
   - Al termine il wizard chiama action `finalize`: pratica `bozza` → `inviata` + auto-chiusura eventi CC
   - Se un upload fallisce chiama `rollback_upload_failure`: elimina la pratica incompleta e i file già caricati, così un nuovo tentativo non duplica i contratti
7. Verifica contratto in `moduli/verifica_contratti.html` → `gestisci-vendita-contratto` action `update`, mode `verify`, che imposta server-side `stato_controllo='controllato'`, `controllato_da` dal JWT e gli snapshot/punteggi catalogo. Il popup di conferma per i contratti Fisso/Energia evidenzia il passaggio rispettivamente al modulo Controllo Fissi / Controllo L&G. Per categoria Energia, sono obbligatori in fase di verifica `numero_contratto_energia` E `ex_fornitore` (entrambi compilati nella sezione "Campi specifici categoria" del popup verifica). Il popup (solo tab "Da Verificare", editabile) contiene una sezione "Inserimento pratica" con **Data di upload** (`vendita_contratti.data_contratto`, input `datetime-local` in ora Europe/Rome) e **Operatore inserimento** (`vendita_contratti.operatore_id`, dropdown dei `profili` attivi) modificabili — salvati sia da "Salva modifica" sia da "Conferma verifica". Nella tab "Verificati" sono read-only: la barra dedicata `IMEI dispositivo` confronta esattamente `vendita_contratti.imei` dopo la rimozione degli spazi e il filtro `Cluster` confronta `vendita_contratti.cluster_cliente` (`Consumer`, `Business`, `Turista`), con fallback all'anagrafica soltanto per righe legacy; non trasformare l'IMEI in una ricerca parziale né invertire la priorità del cluster, altrimenti le pratiche Turista apparirebbero Consumer. La pagina accetta il deep-link `?contratto_id=<uuid>`: dopo aver caricato entrambe le liste valida l'UUID, rileva lo stato corrente, seleziona `Da Verificare` o `Verificati` e apre direttamente il popup del contratto.
8. Post-vendita Fisso: quattro dati precompilati nella Verifica (cliente/tecnologia/codice contratto/POS9001415852), correggibili li salvo POS fisso. Conferma verifica completa crea direttamente In Attivazione. Controllo Fissi mantiene solo Riepilogo, esiti, chat e dati facoltativi: nessun tab Da completare o Compilazione Completata. Da qui Attivo richiede data effettiva, KO azzera attivazione prevista; ripristino admin e relative conferme invariati. Stati storici conservati. Vedi Nuovo flusso Fisso17/11.
9. Post-vendita Energia (L&G): il trigger `trg_vendita_contratti_to_controllo_lg` crea automaticamente una riga in `post_vendita_controllo_lg`. La pagina `moduli/controllo_lg.html` mostra tutti i dati incolonnati in tabella (nessun popup dettagli, nessuno step di completamento): Data Inserimento, Ragione Sociale, CF/PIVA, Numero Contratto, POD/PDR, Ex Fornitore, Contatto (cellulare), Operatore, Stato.
10. Post-vendita Assicurazioni: il trigger `trg_vendita_contratti_to_controllo_assicurazioni` crea automaticamente una riga in `post_vendita_controllo_assicurazioni`. La pagina `moduli/controllo_assicurazioni.html` mostra in tabella: Data Inserimento, Ragione Sociale, CF/PIVA, Numero Contatto, Offerta scelta, Operatore, Metodo di pagamento (RID/Carta di Credito/Carta di Debito), Ricorrenza (Mensile/Annuale).
11. Post-vendita Allarmi. Il trigger `trg_vendita_contratti_to_controllo_allarmi` crea automaticamente una riga In Attesa. In `moduli/controllo_allarmi.html` la scelta OK richiede il giorno di attivazione, visibile accanto allo stato. L’operatore può annullare il popup per mantenere l’esito corrente.

Le pagine post-vendita dei punti 8–11 espongono `Vai alla pratica` per ogni riga e propagano `vendita_contratti.id` al deep-link di Verifica Contratti. Usare sempre l'ID contratto, non `pratica_id`, perché una pratica può contenere più contratti.

---

## Regole di business chiave

### Assicurazione impianti Luce e Gas (12/11/2026)

Inserimento Luce e Gas12/11/2026: dopo i dati contratto, popup MiroxUI con domanda «È stata attivata l’assicurazione impianti?» e soli pulsanti Sì/No. Chiusura senza risposta interrompe il passaggio, mai convertita in No. Scelta obbligatoria per ogni nuovo contratto Energia Consumer/Business, distinta nel carrello e conservata in modifica/bozza, azzerata per il contratto successivo o al cambio categoria; risposta tardiva scartata. Le vecchie bozze senza scelta devono completarla prima dell’invio. Backend valida il booleano contro la categoria riletta dal catalogo prima di scrivere anagrafica/pratica/file; nessuna deduzione OCR, attivazione assicurativa, nuova polizza, punteggio o regola gare. Carrello e dettaglio Verifica Contratti mostrano la risposta (quest’ultimo in sola lettura; storico «Non indicata»). Cambiare categoria fuori Energia azzera il campo per rispettare il CHECK. Pubblicato il12/11 con `b602816`: CI43316501274 Linux/Windows verde,723test; Netlify6af6380510ea6e2e7e177eb3 online. Verificati via HTTP popup/script/stili su entrambe le URL delle due pagine,5asset/SHA e API401 senza JWT. Il successivo rilascio parallelo66a391c/Netlify6af63831b459c7cc43e1fde6 conserva identici i file impianti, riletti anche online.

### Segnalazioni — aggiornamento11/11/2026

Allegati 04/12. I dettagli Da gestire e Riepilogo usano la stessa sezione Allegati. Il nome generato della cartella non compare come titolo. Il renderer distingue elenco vuoto, file salvati e errore di lettura e conserva il link Drive storico se valido. La lettura resta sotto l’ACL Segnalazioni.

Da gestire12/11: il percorso deriva dalla gestione salvata. ASK mostra soltanto il numero ASK obbligatorio (testo non vuoto dopo trim), note e allegati facoltativi; conserva il tipo iniziale, imposta azione ASK/stato Segnalazione in Corso/data apertura e porta al Riepilogo dopo il salvataggio riuscito. Angel mostra note/allegati e Confermo apertura Angel; salva azione Angel e lo stesso stato/data, poi apre il Riepilogo Angel con Apertura Angel confermata. Interna negozio mantiene il menu Azione Eseguita e le regole precedenti di stato/ASK; i valori di gestione storici non riconosciuti conservano questo percorso compatibile. Il riquadro giallo evidenzia sempre ASK - tipo, Angel o Gestione negozio. Nessun nuovo stato/schema o email. Gli errori lasciano aperto il dettaglio con i dati da ritentare; doppio click e chiusura durante salvataggio bloccati.

Gestione Pratica ammette Angel, ASK, Interna negozio e, dal 22/11/2026, Disattivazione Più Sicuri. ASK abilita un secondo select obbligatorio con Recesso, Comportamento Scorretto, Normalizzazione, Reclami su Fattura, Convergenza, Subentro, CS, Altro. Il campo esistente `tipo_ask` salva il sottotipo (null fuori ASK all’inserimento); cambio gestione/reset svuotano e disabilitano il select non pertinente. ASK/Recesso riusa `segnalazioni-files/modelli/disdetta`, ASK/Comportamento Scorretto riusa `modelli/comportamento-scorretto`; tutte le altre scelte nascondono i moduli. Le risposte Storage obsolete sono scartate al cambio/reset ed errori di lettura non risultano come elenco vuoto. Il dettaglio Da gestire mostra il sottotipo iniziale, l’editor ASK lo precompila e conserva come opzione i valori legacy gia salvati. Nel percorso ASK il sottotipo iniziale resta in sola lettura durante la gestione. ASK Manuale conserva il proprio elenco precedente.

Disattivazione Più Sicuri, rettifica 22/11: in Da gestire il solo pulsante Disattivata sostituisce il riquadro Azione Eseguita/Note/Allega file. Conferma l’operazione già effettuata dall’operatore, con `azione_eseguita='Disattivata'`, `stato='Chiuso'` e data di chiusura. Conserva la data di apertura se già presente, altrimenti la valorizza contestualmente. Scrittura atomica condizionata a ID, stato in coda e gestione corrente, con conferma solo se il record è aggiornato. Ricarica Da gestire dopo il successo. Note, file e dettagli già registrati restano consultabili. Nessun collegamento a sistemi di disattivazione esterni.

Disattivazione Più Sicuri, inserimento dal 03/12/2026. Numero Contatto e Dettagli Segnalazione sono nascosti e disabilitati per questa scelta. Il primo cellulare e ogni campo aggiunto richiedono 9 o 10 cifre senza spazi. I cellulari si compilano a mano e i campi aggiunti si possono rimuovere. Si salvano in ordine come elenco testuale in `dettagli_segnalazione` con intestazione `Cellulari da disattivare` e `numero_contatto` null. Il dettaglio Da gestire e il Riepilogo mostrano l’elenco, con lettura compatibile delle pratiche precedenti. Il pulsante Disattivata chiude l’intera pratica.

Webhook Più Sicuri, pubblicato in test il 03/12. `segnalazioni-piu-sicuri` usa JWT e ACL Segnalazioni, prende l’autore dal profilo e salva la pratica insieme all’identificativo idempotente. Il nuovo registro service-only accoda solo le nuove pratiche in modalità attiva. `cron-verifica-contratti` elabora la coda dedicata ogni minuto e gestisce i ritentativi. In uscita invia identificativi e numeri. Il POST di ritorno `segnalazioni-piu-sicuri-esito` usa un token Bearer dedicato e corrispondenza esatta con i numeri inviati. La chiusura richiede tutti gli esiti favorevoli e conserva l’attuale transizione Disattivata. Esiti parziali o errori mostrano i numeri da gestire nelle Note Back Office. Il callback ripetuto e la chiusura manuale già salvata sono gestiti senza riscrivere la pratica. Il collaudo Admin usa numeri sintetici e un riferimento separato. La modalità è una variabile ordinaria Production. URL e credenziali sono Secret. Esiti del collaudo in `docs/STATO_LAVORO.md`.

Grokbot ha confermato una coda operativa in ordine di arrivo, una sola pratica per volta e una chat Will per numero. La domenica, fuori orario, dopo le 19:00 e mentre è occupato accetta le richieste nel registro. Stop alle 19:30 e ripresa alle 09:00 dal lunedì al sabato in Europe/Rome. Allo stop mette in sospeso la pratica e segna in dubbio i numeri privi di conferma scritta. Alla ripresa dà precedenza alla sospesa, ricontrolla i numeri in dubbio su Will e ritenta la consegna degli esiti che il CRM non ha ricevuto. Il CRM riceve il risultato a fine pratica. Durante la sospensione mantiene lo stato Da gestire.

Da gestire e Riepilogo espongono dopo Cliente la colonna Gestione pratica: per ASK mostra `ASK - <tipo_ask>` quando il tipo e valorizzato; se manca il tipo storico conserva ASK. Le altre gestioni mostrano il valore originale, con trattino se assente. Una funzione comune compone il testo da `gestione_pratica` e `tipo_ask`, poi i renderer lo effettuano escaped. Solo visualizzazione dei dati esistenti, nessuna modifica a caricamento, filtri o salvataggio.

`moduli/segnalazioni.html` non distingue Normale/Urgente: rimossi scelta, filtri, contatori, colonne e dettagli; i nuovi record omettono `urgenza` (nullable). Nel Riepilogo restano Segnalazione in Corso e Chiuso; Escalation non e selezionabile, eventuali righe legacy sono visualizzate e filtrate come in corso, ancora chiudibili senza riscrittura dello storico. La scheda Da assegnare e rimossa insieme a ogni azione/campo di assegnazione. Le nuove richieste usano `stato='Da gestire'` e sono immediatamente nella coda comune Da gestire; i due stati storici In attesa Assegnazione/Assegnata confluiscono nella stessa coda e nei contatori senza riscritture DB.

L'operatore della nuova segnalazione e il `nome` del profilo restituito da `Auth.richiediAuth()`, mostrato readonly e riletto al submit, senza dropdown o valore autore ricavato dal campo. Cambia apre una conferma MiroxUI con Logout/Annulla; Logout esegue `auth.signOut({scope:'local'})`, controlla l'errore e soltanto dopo torna al login tramite `Auth._indexPath()`. Liste, dettagli e filtri mostrano soltanto l’autore originale `operatore`, mai un fallback all’assegnatario storico; se assente mostrano un trattino. I filtri Operatore sono derivati dai nomi realmente presenti nei risultati, non da un elenco fisso.

Il primo dato cliente e CF/P.IVA, validato da AnagraficaHelper; ricerca automatica dopo digitazione/uscita campo e pulsante Cerca cliente per retry. `AnagraficaHelper.cerca()` legge l'anagrafica con la sessione esistente e autocompila ragione sociale e cellulare, entrambi modificabili. Cambio CF/reset invalida dati e richieste precedenti; risposte tardive non sovrascrivono un'altra anagrafica o correzioni durante la lettura. Nessun risultato consente compilazione manuale; errore richiede retry. Invio attende profilo/ricerca, rivalida il form e blocca doppio click. Le correzioni appartengono alla segnalazione: nessuna scrittura su anagrafica, schema/RLS/RPC/trigger o dati storici. ASK Manuale salva Chiuso e l’operatore autenticato, senza assegnatario. Nessun invio email dal modulo: rimosso MiroxMailer e il relativo flusso; `mirox-send-email` rifiuta con410 il template `segnalazione_assegnata` o `related_table=segnalazioni` anche per client legacy. Nessuna cancellazione di dati, template DB o colonna assegnatario; nessun nuovo endpoint/schema.

### Verifica Energia con CSV WindTre (18/11/2026)

Solo Energia Consumer/Business. In Upload Contratti il passaggio da Dati contratto ad Allegati richiede il confronto con la bolletta e la seconda digitazione del POD/PDR in un popup con il primo codice in evidenza. Il core `js/energia-core.js` condivide formato e normalizzazione fra browser e API creazione. La conferma vale per il singolo codice e contratto; modifica del campo o nuovo contratto la azzerano. Bozze locali antecedenti tornano ai dati contratto o chiedono la modifica della riga aggiunta. L’API verifica entrambi i valori prima di scrivere e salva il solo POD/PDR.

`Carica CSV WindTre` in Verifica usa `gestisci-controllo-lg/import_shared_csv` con ACL Verifica fresca e limite 4 MiB. Il riscontro delle pratiche Energia inviate in **IN ATTESA CSV** avviene in transazione durante l’import. La chiave è il POD/PDR registrato. La corrispondenza univoca salva il numero da **Proposta di Contratto** (H) e il tipo da **Tipo Richiesta** (K), poi passa a **IN ATTESA VERIFICA**. L resta un dato diverso. Numero e tipo restano stringhe. Pratica senza punto nel file, ambiguità o dati incompleti portano a **DA VERIFICARE**, con nota automatica nel popup **Cambia esito** e nell’icona in elenco. La conferma degli allegati è manuale. Ex Fornitore è facoltativo, come dato compilabile in Verifica.

La migrazione `20261118223152_energia_verifica_solo_csv.sql` spegne le RPC della vecchia coda Energia e trasferisce i precedenti errori automatici fra le pratiche da riscontrare al prossimo caricamento, conservando le decisioni manuali. Le conferme già pronte conservano il riscontro esistente. Il CSV acquisisce soltanto numero e tipo. Modificare POD/PDR o numero in una pratica pendente rimette il riscontro automatico in attesa del file. **Cambia esito** usa l’archivio manuale con versione. **DA VERIFICARE** richiede una nota e **IN ATTESA CSV** richiede un nuovo riscontro, anche con lo stesso file. La conferma richiede la prova del CSV legata al numero e al punto attuali.

Dal 01/12/2026, con prova CSV valida **Conferma verifica** si può usare direttamente dallo stato manuale **Da verificare**. La migrazione `20261201103645_energia_conferma_da_verificare.sql` ha aggiornato la funzione di ammissibilità condivisa da API e trigger.

Rettifica del 01/12. L’esito manuale **In attesa verifica** abilita **Conferma verifica** anche senza prova CSV, per il POD/PDR e il Numero Contratto Energia già salvati e controllati dall’operatore. L’esito manuale favorevole decade alla modifica effettiva di uno dei due campi. **In attesa CSV** resta un’attesa esplicita, **Da verificare** conserva la propria nota sino alla normale conferma o a una nuova scelta manuale. La migrazione `20261201113938_energia_conferma_riscontro_manuale.sql` aggiorna le due funzioni esistenti di ammissibilità e invalidazione, con firma e privilegi già in uso.

Tutti i profili con ACL Verifica possono modificare i quattro campi Energia sia in attesa sia nei Verificati. Numero già verificato e tipo acquisito si vedono anche in Controllo Luce & Gas. L’import da Verifica sostituisce le righe della fonte corrente, aggiorna gli esiti L&G compatibili per numero, punto e fiscale e rispetta i blocchi manuali. L’import storico da Controllo L&G conserva il proprio report e l’aggiornamento del registro dei tipi. Il dato storico già classificato si legge dal registro privato. Dettagli in `database/README.md`.

Il popup di import rimane in caricamento fino al risultato della transazione e al tentativo di aggiornamento della lista. I conteggi completi del server sono obbligatori per mostrare l’OK finale. Il ripristino una tantum richiesto il 18/11 ha riportato tutte le 53 pratiche Energia pendenti in IN ATTESA CSV, azzerando numero, ex fornitore e riscontro precedente. POD/PDR e allegati consentono il nuovo caricamento manuale.

Webhook Grokbot del 30/11. Si accoda soltanto da `import_shared_csv` con configurazione server completa e abilitata in produzione. La migrazione `20261130083130_energia_webhook.sql` aggiunge la coda `vendita_energia_webhook` e tre RPC INVOKER service-only. La RPC di import avvolge quella esistente, rileva il totale Energia in **IN ATTESA VERIFICA** e accoda atomicamente l’evento. Usiamo l’UUID del profilo autenticato, incluse le identità con alias, e il numero di righe normalizzate. Il raggruppamento è per account e sposta l’invio a cinque minuti dall’ultimo import riuscito. Il worker applica timeout di 10 secondi e ritentativi dopo 30 secondi e 2 minuti, con log compatto in Netlify. Il payload contiene solo tipo evento, timestamp Europe/Rome, account e due conteggi. Le variabili `GROKBOT_ENERGIA_WEBHOOK_*` si configurano solo lato server e i valori restano fuori dal repository. L’attivazione è esplicita. Flusso, migrazione e controlli sono nel README e nella guida database.

Rettifica19/11: nel dettaglio Energia, **Campi specifici categoria** mostra il Tipo pratica registrato in sola lettura. Per più righe dello stesso POD/PDR, usa in ordine Data Inserimento Mirox (`data_contratto`, fallback `created_at`, giorno Europe/Rome) uguale a Data Firma M, CF E o P.IVA F secondo il cluster, esclusione `Annullato` in X. Si passa al criterio successivo solo se rimangono più righe. Zero o più riscontri finali producono una nota specifica e DA VERIFICARE. Il caricamento riesamina anche i precedenti DA VERIFICARE automatici senza override manuale. La proposta può distinguere pratiche con lo stesso punto e numeri diversi, con guardia sul riuso della medesima coppia. Migrazione `20261118230401_energia_csv_screma_duplicati.sql` prima del deploy.

Rettifica20/11: l’import richiede **POD/PDR e Data Firma M** uguale al giorno di inserimento Mirox (`data_contratto`, fallback `created_at`, Europe/Rome), anche con una sola riga. Fiscale e stato restano filtri successivi sui duplicati. Punto assente, data mancante, non valida o discordante, ambiguità e campi incompleti scrivono **ERRORE CSV** con nota obbligatoria. Il prossimo import riprende questi errori automatici e le pratiche IN ATTESA CSV. **DA VERIFICARE** resta per la revisione successiva prevista con Grogbot e per le decisioni manuali. L’icona note in elenco apre il motivo CSV oppure la nota di revisione secondo l’esito. Migrazione `20261120102022_energia_data_firma_errore_csv.sql` riclassifica i soli precedenti errori dell’import ancora pendenti e conserva prove pronte e override manuali. Applicata e verificata come `20261120121655` prima del deploy `888cca1`. Stato del rilascio nel promemoria.

Reset test novembre20/11: su richiesta del proprietario, tutte le 56 Energia inviate con Data Inserimento di novembre2026 Europe/Rome sono tornate in IN ATTESA CSV. Riaperti 30 verificati e rimosse le loro 30 righe Controllo L&G, da ricreare alla prossima conferma ordinaria. Azzerati numero e riscontri, incluse le decisioni manuali nel perimetro. Bollette, gestore uscente, note, punteggi, altri mesi e fonte CSV conservati. Operazione una tantum già conclusa, con snapshot, prova rollback e rilettura descritti nel promemoria.

CSV Energia20/11, rettifica dopo il test: il parser normalizza Data Firma italiana con giorno e mese anche a una cifra e anno a due cifre nel 2000–2099. Il controllo calendario resta quello esistente. Un POD/PDR in notazione scientifica blocca l’import condiviso prima della RPC con riga e indicazione di recuperare l’export con il codice completo. Il parser conserva la corrispondenza esatta e non ricostruisce le cifre mancanti. File originale del test: sette righe, due PDR in notazione scientifica alle righe2–3 e tutte le date con anno a due cifre. Collaudo locale su originale intatto e riproduzione in memoria con punti sintetici. Pubblicato con `47a4ecf`, senza operazioni sui dati. Prove nel promemoria.

Upload Luce & Gas19/11: bolletta PDF obbligatoria per ogni contratto Energia Consumer/Business, indipendente dal catalogo documenti. Creazione e finalizzazione validano categoria e allegati persistiti lato server. L’upload e la Verifica Energia pendente escludono il nuovo allegato di tipo `documento_identita`.

Correzione del 21/11: la Function rilegge l’anagrafica per confrontare la ricevuta d’identità soltanto quando il carrello contiene almeno un contratto soggetto al controllo. Le righe Energia ignorano eventuali riferimenti residui a PDA in staging. La pratica solo Energia conserva la ricevuta a `NULL` e prosegue verso il caricamento della bolletta dopo la verifica del consenso. Nel wizard la cittadinanza usata per il permesso di soggiorno proviene dalla ricevuta solo quando il carrello richiede il controllo d’identità.

POD/PDR normalizzato con spazi rimossi, maiuscole e zeri iniziali conservati. Dopo la ridigitazione, la action `check_punto_energia` della Function carrello interroga il solo esito booleano. Il server ripete il controllo durante la creazione. Migrazione `20261119173949_energia_upload_bolletta_duplicati.sql` prima del deploy. Il trigger e l’indice univoco bloccano la stessa chiave Energia per giorno di `created_at` in Europe/Rome, anche con invii simultanei o durante la correzione di un punto inserito oggi. Tutti gli operatori, negozi, cluster e stati condividono la regola. I duplicati preesistenti conservano lo storico e sono considerati nella ricerca.

Rilascio19/11: migrazione registrata come `20261119175643` e codice `4fa8ae4` online. Bonifica una tantum limitata alle pratiche Energia inviate con `stato_controllo='da_controllare'` in tutti gli esiti della scheda Energia. Associazioni e riferimenti verificati e ricontrollati sotto lock prima di eseguire la rimozione per tipo `documento_identita`. Rimossi 35 record e 35 oggetti esclusivi via Storage API, con rilettura finale di 35 contratti e bollette presenti, 368 identità sui verificati, zero identità sui pendenti. Contesto `mirox.verifica_commit` solo transazionale per preservare la revisione documentale della coda legacy. Esiti e prove in `docs/STATO_LAVORO.md`.

### Invio diretto Assicurazioni e Allarmi (30/11/2026)

Lo step Dati contratto porta al carrello senza allegati. Nei carrelli misti l’identità va associata solo ai contratti soggetti. Il trigger `trg_verifica_al_invio` porta Assicurazioni e Allarmi a `controllato` nella transazione di finalizzazione della pratica, con data e autore automatico (`controllato_da=NULL`). I trigger esistenti aprono Controllo Assicurazioni con esito vuoto e Controllo Allarmi in In Attesa. Il consenso privacy e l’esito post-vendita seguono il flusso ordinario.

Nei Verificati il dettaglio mostra `modalita_pagamento_assicurazione` e `ricorrenza_assicurazione` per Assicurazioni e `modalita_pagamento` per Allarmi. Le categorie entrano nei soli Verificati e l’API respinge la riapertura. La migrazione include le righe già inviate e ancora da controllare, conserva gli allegati esistenti e usa gli stessi trigger di post-vendita.

### Stati manuali in Verifica Contratti (10/11/2026)

Aggiornamento11/11 con migrazione sorgente `20261111131639_vendita_note_stato_verifica.sql` applicata in produzione come `20261111133257`. Il pulsante grande Cambia stato in cima al dettaglio apre un popup con select e Salva. Da verificare richiede una motivazione di 1–2000 caratteri, validata in UI, API e DB. Da confermare salva senza nota. L’icona chat in elenco compare solo per Da verificare e apre il testo escaped in sola lettura. Esiti legacy senza motivo mostrano l’assenza della nota. La tabella separata aggiunge `motivo` e `versione`. La RPC a sette argomenti usa la versione dell’esito per impedire sovrascritture anche a stato uguale e ammette retry identici dello stesso autore. La firma precedente chiede di ricaricare. Il vincolo sulla motivazione è NOT VALID per conservare gli esiti legacy e si applica a ogni nuova scrittura. Elenco fino a1540px.

Le schede In Attesa sono Mobile, Fisso, CB ed Energia. La categoria si ricava dallo snapshot del contratto, con fallback al catalogo per ID. Customer Base confluisce in CB. Ogni scheda mostra solo la propria categoria e ne conta le righe prima dei filtri. Ricerca, Esito e giorno sono condivisi fra le schede In Attesa. I link diretti selezionano la categoria del contratto in attesa o la scheda Verificati per un contratto concluso.

Colore applicato soltanto alle etichette nelle schede dei contratti in attesa, con In attesa blu per le righe senza scelta. Intestazione e celle della colonna Stato usano lo sfondo normale. Dal dettaglio, Cambia stato salva Da verificare (rosso) o Da confermare (verde) solo sui contratti in attesa. Le etichette non sostituiscono `vendita_contratti.stato_controllo`: Conferma verifica resta il passaggio di approvazione e la riapertura riparte dal blu. La tabella `vendita_stati_verifica_manuale` è separata dal collaudo automatico. Lettura RLS per `verifica_contratti`, salvataggio solo via action omonima `set_stato_verifica_manuale` su `gestisci-vendita-contratto` e RPC service-only con controllo di concorrenza. Nessun cambio anagrafica, post-vendita o risveglio del verificatore. Migrazione `20261110102143_vendita_stati_verifica_manuale.sql` applicata e riletta in produzione come `20261110102749`.

### Verifica automatica contratti (27/10/2026, modalità collaudo)

Rimozione UI richiesta il 10/11/2026: `moduli/verifica_contratti.html` espone le liste In attesa e Verificati, senza pannello, esiti, filtri o polling del collaudo automatico. Il dettaglio conserva allegati, modifiche e conferma manuale. La modifica è limitata alla pagina. Backend, configurazione, storico, import CSV Controllo L&G e controllo identità nell’upload sono separati.

Implementati motore `js/verifica-contratti-core.js`, pannello `js/verifica-contratti-automatica.js`/CSS, API/worker/cron e migration additiva `20261027172616_verifica_automatica_contratti.sql`. **Migration applicata a production** (versione20261027172616, nome verifica_automatica_contratti); configurazione collaudo, RLS e grant riletti, zero analisi/notifiche. Rilascio autorizzato dal proprietario. Non abilitare automaticamente la modalità attiva. Guida e limiti: `docs/VERIFICA_AUTOMATICA_CONTRATTI.md`; analisi storica separata. Nessuna nuova dipendenza/env richiesta; riusati Anthropic Haiku4.5 e chiavi backend esistenti. Il worker ha HMAC con contesto dedicato derivato dalla service role, non dai segreti degli altri agenti.

Checklist confermata: integrare dati mancanti provati, intestazione contratto/CF/PIVA, identità valida **alla data firma contratto**; Business confronta il CF personale dalla PDA con il documento, riscontrando separatamente CF/PIVA aziendale con anagrafica; senza PDA usa Nome referente; la PDA resta verificata separatamente. Per MNP confrontare ICCID della copia SIM con quello **uscente nella sezione portabilità** della PDA, mai nuova SIM o telefono. Energia: identità, bolletta intestata correttamente, prime due pagine con nome/POD/PDR; gestore uscente dalla bolletta, numero nuovo contratto da CSV ufficiale WindTre con match fiscale+punto univoco. CSV quotidiano disponibile in Verifica; fonte almeno del giorno del turno, non necessariamente nuova il giorno del riesame. Date upload/esportazione non valgono come firma; fonte firma PDF, colonna CSV esplicita o attestazione operatore tracciata. Nessuna biometria/nuovo controllo tecnico firme.

Primo turno21:00Europe/Rome tutti i giorni, nuovi invii dopo21 al turno successivo. Nuovi contratti e backlog iniziale attendono prossimo turno; dopo primo tentativo correzioni/allegati/CSV accodano subito riesame, recuperato dal cron entro un minuto se dispatch fallisce. Quattro esiti UI: Da controllare, Controllato, Da verificare, In attesa CSV. Anche contratto assente da CSV valido resta in attesa; problemi veri prevalgono e non sono mascherati dal CSV. Gli esiti sospesi vivono nelle nuove tabelle, senza nuovi valori in `vendita_contratti.stato_controllo`: preservati conteggi e trigger. Nessuna riscrittura autonoma anagrafica condivisa/offerta/punti o valori esistenti discordanti.

Default `vendita_verifica_config.modalita='collaudo'`: analisi richiesta dall'admin senza approvazione automatica; email opzionali con email_collaudo e conferma assistita successiva; prova non conta come primo tentativo reale. `attiva` abilita turno/riesame/email e disabilita conferma manuale; `spenta` blocca il commit automatico. Letture cache per hash PDF+modello+prompt; collaudo forza rilettura. Claim massimo2lavori, lease12min e CAS/revisioni/fingerprint; conferma+audit+outbox in un'unica RPC INVOKER service-only. Cambi anagrafica rilevati in sola lettura, nessun trigger sul CC.

CB `smartphone_reload=true` e `smartphone_reload_modalita='Disattivazione cliente'`: email `mirko.piasenti@gmail.com` appena verificato; WhatsApp resta manuale e non si tratta del catalogo Reload dismesso/Exchange/Forever. Problemi Da verificare a `mirko.piasenti@mail.com` (dominio esatto), italiano semplice. Attesa CSV da sola senza email errori. Outbox con dedupe; retry solo su mancata accettazione SMTP certa; invii ambigui riconciliati da admin nella pagina con audit e conferma esplicita prima del reinvio. Nessun invio di prova eseguito. L'upload CSV verifica non aggiorna stati L&G o timestamp Netto: il flusso Controllo L&G esistente resta separato.

Nota caricamento Verifica Contratti (fix27/10): il ruolo authenticated legge vendita_contratti ma non righe vendita_pratiche (RLS senza SELECT policy). Non aggiungere inner join/filtro browser su pratiche agli elenchi: elimina tutti i contratti. Mantenere query storica su contratto/anagrafica, controllo pratica inviata nel backend, stati caricamento loaded/loading/error separati per tab. Polling esiti non deve sovrascrivere errori o richieste pendenti con una cache vuota. Nessuna apertura RLS o modifica DB per questa correzione.

Preparazione collaudo28/10 (pubblicata): proprietario gestisce manualmente tutti i contratti preesistenti; nessun test massivo sullo storico. Nuovi inserimenti da provare insieme durante il giorno con scansioni migliori, mantenendo collaudo. Lettore `verifica-documenti.js` usa tool forzato trascrivi_documento con allowlist/tipi/pagina/citazione verificati lato server (anche false richiede evidenza); un solo secondo tentativo sul formato malformato, poi errore tecnico. Testo digitale dal medesimo PDF ricostruito per coordinate e numerato per pagina, limiti60pagine/100mila elementi/120mila caratteri/5s; pagina senza testo resta alla visione. PDF originale inviato integro; nessuna ricostruzione generativa o valore CRM suggerito. Cache versionata anche con READER_VERSION. Polling dettaglio protegge soltanto input data in modifica, non focus sul pulsante. Nessuna nuova dipendenza/env/migration; Pubblicato su richiesta84bb3100ecb971be5f95a162039199abf750f7e3, CI40563525900 verde425/425; Netlify6ae0f23563f8ffded0ed96e1 e asset verificatiHTTP. Dopo timeout Disk IO e passaggio Nano->Micro effettuato dal proprietario, alle22:15 del27/10 Auth/REST/SQL rispondono e modalità collaudo è riconfermata,0verifiche in corso/0notifiche verifica. Nessuna modifica compute eseguita dall’assistente. Nessun cambio modalità o test AI reale avviato durante questo intervento.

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

### Collaudo assistito con conferma del singolo contratto (28/10/2026)

Il proprietario autorizza Codex a confermare il singolo contratto dopo un collaudo
interamente positivo, senza chiedere una nuova autorizzazione per ogni conferma.
La simulazione del worker resta separata dalla conferma assistita successiva;
questa autorizzazione non abilita la modalita automatica serale o test massivi.
Prima della conferma controllare ultima esecuzione collaudo conforme e recente,
versione corrente, zero errori/attese, revisione non cambiata, nessuna analisi in
corso e fingerprint identico di contratto/anagrafica/pratica/documenti/regole.
Rileggere anche i byte degli allegati e confrontare SHA256/pagine con le prove.
Eventuali integrazioni vanno salvate e riscontrate in un nuovo collaudo coerente.
Conferma transazionale con confronto ottimistico e audit: stato contratto e
verifica `controllato`, job fermo, autore assistito esplicito nelle note/log;
non attribuire l’azione a un profilo umano inventato. Punteggi e dati commerciali
inalterati. Problemi, attese CSV o cambiamenti bloccano la conferma. Le notifiche
restano soggette alla configurazione esistente; nessuna attivazione globale.
Nessuna nuova modalita UI, migration o modifica schema/RLS/CC: procedura operativa.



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

Correzione pubblicata del28/10: per Mobile senza sezione
`PASSA A WINDTRE`, una PDA digitale completa e leggibile con numerazione pagine
coerente consente `portabilita=false`; numero definitivo dalla sezione contrattuale
`DATI DELLA SIM WINDTRE`, mai dal contatto firma. Il lettore serale riusa il
parser per coordinate dell’upload (`readPdfData`, dati e pagine dal medesimo PDF),
con evidenza di pagina/sezione e cache versione `2026-10-28.1`. PDF incompleto/ibrido,
numero ambiguo o evidenze discordanti restano incerti; non basta un mancato
riconoscimento della portabilita per concludere nuova SIM. Esamina anche gli
operatori immagine: piccoli loghi ammessi, raster estesi/operazioni immagine non
riconosciute impediscono questa deduzione. Il percorso upload mantiene i controlli
precedenti, senza il nuovo costo di scansione operatori. Nessun cambio DB; pubblicata con `a609019`.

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

### Separazione Reload / Professional Cloud (rettifica17/11/2026)

Reload Exchange e Reload Forever appartengono a Mobile/Customer Base fuori dal cluster Business; nel Business non vanno proposte ne accettate da upload o modifica API. Professional Cloud resta soltanto Mobile/Fisso Business. Usare lo scope condiviso categoria+cluster, con priorita al cluster del contratto e fallback anagrafico solo per visualizzare righe legacy. Non dedurre servizi attivi dalla partita IVA o dalla sola appartenenza Business. Nel riepilogo di un Business storico Cloud NULL deve apparire «Non rilevato», distinto da No esplicito; non assegnare automaticamente presenza/gestione o rieseguire un backfill su tutti i verificati. Il recupero Mobile13/11 riguardava le sole26pratiche In attesa. Rettifica UI/API pubblicata17/11; dati storici invariati. Test reali delle due API bloccano entrambe le Reload Business prima delle scritture; visibilita Verificati/fallback/precedenza cluster e riepilogo Cloud NULL/No/Si verificati. Suite832/832 e build verdi in copia isolata, DOM Node Fisso/Box verde, nessun browser. README/CLAUDE/databaseREADME/promemoria aggiornati. Pubblicato17/11 con `569908f`: CI44181328711 LinuxNode22/Windows verde,832test; Netlify6afcc888ce64a2d763b1af86 online. HTTP12asset/HTML/script/stili/PrettyURL e3API401 verificati.

Rettifica UI17/11 precisata dal proprietario: Professional Cloud deve riprodurre lo stesso controllo e flusso di Reload Forever in Campi specifici categoria, non un campo testuale readonly aggiunto. Checkbox Attivo, conferma di ogni attivazione/disattivazione, popup Mantieni attiva/Richiedi disattivazione, select e pulsante Scegli gestione con conferma dei cambi. Riutilizzare lo stesso binder di checkbox, con etichetta e popup Cloud; annullamenti/chiusure/doppi clic/risposte obsolete non cambiano la scelta. Dati verificati disabilitati come Reload; nessun popup automatico readonly. NULL storico resta Non rilevato e non diventa No se non modificato. Scope solo Mobile/Fisso Business. Salvataggio dalla stessa azione generale del contratto, presenza e gestione validate come prima; nessun salvataggio diretto al click, nuova migration/backfill o modifica punti/stati. La precedente proposta locale di soli campi testo e superata.837/837test e build in copia isolata verdi; DOM Node esegue il dettaglio completo, conferma/popup Cloud, payload generale, annullamento, NULL intatto e readonly. Il binder blocca la propagazione dei change prematuri; dirty/bozza aggiornati solo dopo conferma. README/CLAUDE/databaseREADME/promemoria aggiornati, nessun browser o pratica reale. Pubblicato17/11 con `f9a8ec1`: CI44184096630 LinuxNode22/Windows verde,837test; Netlify6afccc4d7196604269750ff4 online. HTTP12asset/HTML/script/stili/PrettyURL e3API401 verificati.

### Professional Cloud Mobile e Fisso Business (28/10/2026)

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

### Codici cliente WindTre anagrafici (27/10/2026)

Codici cliente WindTre anagrafici (27/10): una anagrafica puo' avere piu' codici,
conservati tutti senza sostituzione. Da PDA Mobile/Fisso/Customer Base si legge
"Codice Cliente", distinto dal codice contratto; testo con prefissi e zeri
iniziali, nessuna conversione numerica. Dal13/11 sono ammessi anche i punti,
conservati nel valore (esempi: P2234324, 235345, 1.2343245, 123.131243).
Validazione cliente separata da quella contratto: lettere, cifre, punto,
trattino e slash, massimo80caratteri, primo carattere alfanumerico o punto e almeno
una cifra; punto ammesso in qualunque posizione anche ripetuto, senza rimuoverlo.
Spazi rimossi e lettere maiuscole come prima. Regola comune a
input manuale, OCR/testo PDF e backend; CHECK del solo registro adeguato.
Migration production `20261113090516` applicata/riletta:80righe identiche per
impronta e RLS/grant invariati; sorgente `database/20261113090317_codici_cliente_windtre_punti.sql`.
Estensione punto iniziale production `20261113090903` applicata/riletta, sorgente
`database/20261113090800_codici_cliente_windtre_punto_iniziale.sql`; stesso riscontro
sulle80righe e permessi, test inclusi su punti iniziali/finali/ripetuti.
Pubblicato13/11 con `1d64940`, CI43402343513 Linux/Windows verde e Netlify
6af6d97729db26e9ce8959ad online;5file/SHA e HTML/inline/PrettyURL verificati
via HTTP, punti iniziali/finali/ripetuti accettati dal core pubblicato, OCR401
senza JWT.735/735test e build
verdi, collaudo SQL isolato e lettura PDF sintetico/restore/backend/wizard verificati.
Nuovo campo anagrafico nel wizard;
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

### Identificazione PDA e dati Mobile (27/10/2026, online)

Per i nuovi upload Mobile/Fisso/Customer Base, `codice_contratto` e' obbligatorio:
deriva da Codice Contratto/Numero Contratto, mai dal codice cliente. Una PDA
contiene un solo contratto. Normalizzazione condivisa `js/vendita-pda-core.js`:
stringa maiuscola senza spazi, zeri iniziali conservati; nessuna conversione numerica.
Il codice ammette da 1 a 80 caratteri con almeno una lettera ASCII o una cifra.
I simboli `. _ / - + # @ & * % =` sono parte del valore canonico, anche a inizio
codice. La regola vale nel popup manuale, nel carrello, nelle API e negli editor PDA.
La lettura PDF e il riscontro Business conservano i separatori per confrontare il codice intero.
Duplicati bloccati globalmente fra negozi, categorie, clienti, mesi, operatori e
stati, anche nelle bozze e nel carrello; reinserimenti ammessi con codice nuovo.
Il percorso manuale chiede prima il codice; OCR mancante/ambiguo richiede input
manuale. Errori del controllo bloccanti; indice UNIQUE DB tutela la concorrenza.
Storico senza nuovi dati conservato, nessuna estrazione/backfill automatici.
Solo Mobile richiede costo mensile base dell'offerta (primo importo, esclusi
accessori/rate device/attivazione), sempre confermato nel popup, numero del
contratto e scelta portabilita'. Con MNP: numero definitivo=MNP, numero SIM
come provvisorio e operatore attuale obbligatori. Customer Base riceve codice contratto e codice cliente anagrafico, senza i dati specifici Mobile.
Turista conserva offerta/categoria automatiche e assenza di email/indirizzo:
lo step contratto mostra soltanto i nuovi dati PDA, senza esporre i campi catalogo.
Il contatto anagrafico/OTP viene da DATI FIRMA ELETTRONICA della prima PDA del
carrello, con compilazione manuale se assente e modifica OTP esistente conservata;
le PDA successive non sovrascrivono il contatto. Upsert esistenti aggiornano
automaticamente il cellulare cambiato; riuso del consenso valido invariato.
Nuovi dati consultabili/correggibili dagli utenti attivi in Verifica Contratti,
Storico Cliente e, per il codice Fisso, Controllo Fissi. Correzioni soggette allo
stesso vincolo di unicita'; il codice Fisso e' coordinato con `cod_contratto`.
Debug rilascio: loader chiuso se duplicato al submit, dati Mobile gia' presenti
non azzerabili tramite modalita legacy, seconda PDA di altro CF/PIVA bloccata
prima dell'upload. Editor non chiudibile durante salvataggio; prima di aprirlo
salvare le altre modifiche del popup per evitare perdite di input.
Migration applicata/riletta; prove DB transazionali con rollback riuscite, zero
righe di collaudo conservate. Risposte tardive reinserimento scartate su revisione, cliente, categoria e step. OCR considera anche le SIM dati Business; prefisso 39 senza + rimosso soltanto con lunghezza internazionale, mai da numeri nazionali 39x. Deploy c4176c8 e CI40498935335 verificati; nove PDF reali con esito atteso, comprese SIM dati Business. Prima del primo utilizzo ricaricare i client.


Aggiornamento UI27/10: durante l'upload il costo Mobile compare soltanto nel
popup (precompilato con AI se letto, altrimenti vuoto) e viene salvato come prima.
Con Analizza con AI scelta nuovo numero/portabilita, numeri e gestore restano
nascosti e compilati automaticamente, anche nel riepilogo del carrello. Con
Continua senza AI i campi telefonici sono visibili: Numero di cellulare per
nuova attivazione; con portabilita Numero provvisorio, Numero da portare (MNP)
e Operatore di provenienza. La modalita di lettura e' metadato solo del draft/
carrello, conservato al ripristino e azzerato sul nuovo contratto; vecchie bozze
senza modalita restano manuali. OCR fallito o numerazioni/gestore incompleti:
blocco prima dello staging e invito a riprovare AI o scegliere esplicitamente
il percorso manuale, senza inventare valori o mostrare automaticamente i campi.
Editor post-vendita completi; nessuna modifica schema o payload dei dati DB.


Recupero numerazioni PDF27/10: `ocr-pda` usa anche `_lib/pda-pdf-text.js`
con `unpdf@1.9.1` (PDF.js serverless, Node22+, modulo esterno esbuild).
Ricostruisce tutte le pagine per coordinate: l'ordine interno del content stream
puo' collocare il numero prima del titolo della sezione pur mostrandolo sotto.
Da DATI DELLA SIM WINDTRE recupera solo numero SIM; da PASSA A WINDTRE numero
MNP e Operatore attuale. Valori testuali univoci prevalgono sul risultato AI;
valori discordanti/invalidi non vengono scelti arbitrariamente. Nessun fallback
sul contatto firma e nessuna deduzione di prezzo/codice dal testo di altre sezioni.
Pagine ibride/scansioni senza sezione testuale non provano assenza MNP: resta
la lettura AI. Limiti del parser60pagine/100mila elementi/5s dopo apertura;
PDF non estraibile o oltre limiti usa la lettura AI esistente. Dati solo in memoria,
nessun log del testo o invio aggiuntivo. Campi AI nascosti e popup costo invariati;
nessuna modifica DB/storico. Dipendenza fissata nel lockfile e mantenuta esterna
per preservare l'import ESM dinamico di PDF.js.

Codice PDA nel percorso AI: nascosto anche in Dati Contratto e nel riepilogo
carrello, per Mobile/Fisso/Customer Base; resta conservato in bozza/payload/DB e
nel controllo duplicati. Manuale ed editor post-vendita mantengono il codice
visibile. Se AI non legge il codice, blocco con invito a riprovare o scegliere
il manuale esplicitamente, senza aprire il popup codice nel percorso AI.

Opzioni Mobile e rivenditore27/10: `MiroxPda.mobileOptionId` preseleziona
Nessuna opzione senza portabilita; con MNP sceglie la voce per Iliad/Coop/Poste/
Tiscali (alias Iliad Italia, CoopVoce, PosteMobile/PostePay) oppure MNP standard
per gli altri gestori. Usa catalogo attivo e soli collegamenti dell'offerta;
nessuna voce inventata o scelta arbitraria se ambigua/non disponibile. Senza
gestore o portabilita determinabili resta da scegliere. Campo Opzione visibile
come prima e modificabile: la correzione dell'operatore prevale fino a nuova
lettura/PDA, si conserva nel carrello/draft e al cambio offerta se ancora ammessa.
Metadato client `pda_opzione_manuale`, escluso dal payload DB; vecchie scelte
senza metadato si conservano. Punteggi e documenti dipendono dalla voce scelta,
sempre tramite il catalogo esistente; nessuna modifica dei punteggi di catalogo.
Codice rivenditore nascosto per tutte le categorie upload e fissato9001415852
(Legnago), anche nel backend create e nei restore/cart/payload: OCR, input
precedenti o client vecchi non possono cambiare il negozio del nuovo inserimento.
Storico e correzioni post-vendita invariati; nessuna migration o backfill.
Su istruzione del proprietario27/10: non usare il browser per i collaudi;
assistente esegue soltanto test interni/debug e controlli HTTP/CI. Test UI a cura
del proprietario fino a nuova indicazione.

Conferma cambio opzione27/10: quando si modifica una preselezione automatica
Mobile, popup MiroxUI con valore originale/proposto, Conferma modifica e
Mantieni scelta automatica. Fino alla conferma resta selezionato il valore
originale: nessuna variazione anticipata a punteggi, documenti o bozza. Annulla/
chiusura conserva la scelta automatica; conferma applica l'override manuale.
Scelte gia' manuali o senza preselezione non richiedono il popup. Nuova PDA
riparte dall'automatismo. Doppio cambio e conferme tardive su altra PDA/offerta/
contratto non applicano modifiche alla nuova compilazione. Nessun cambio DB.

Dispositivo automatico27/10: dove il catalogo consente la scelta, la PDA
preseleziona Si per dispositivo presente e No per assenza esplicita; dato mancante,
parziale o contraddittorio resta senza selezione. OCR non trasforma piu' campi
non letti in false. Prima di modificare la scelta automatica compare MiroxUI:
Conferma modifica oppure Mantieni scelta automatica. Fino al consenso il valore
precedente e IMEI/prezzo/acquisto restano invariati; annulla/chiusura li conserva.
Dopo conferma prevale la correzione manuale. Stato automatico/override conservato
in draft/carrello tramite pda_dispositivo_auto e pda_dispositivo_manuale (solo
client, esclusi dal payload DB), azzerato con nuova PDA; bozze legacy preservate.
Conferme tardive e doppio cambio protetti. Vincoli FWA Indoor e Customer Base con
telefono obbligatorio restano attivi: dispositivo Si e acquisto vincolato non
vengono sovrascritti dall'OCR. Campi positivi ancora precompilati; niente dati OCR
della pratica precedente riapplicati al contratto ripristinato. Nessuna migration,
dipendenza, riscrittura storica o cambio punteggi. Collaudi solo interni/HTTP, mai
browser su istruzione proprietario.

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

### Compilatore disdette (dal 2026-08-06, migrations 063–064)
- Varianti consentite: `sim_consumer`, `sim_business`, `fisso_consumer`, `fisso_business`; ogni PDF riguarda una sola utenza.
- Tutti i dati anagrafici, di contatto, indirizzo, utenza e le scelte pertinenti sono obbligatori. La data è precompilata con oggi ma è l'unico dato facoltativo e può essere cancellata senza bloccare la generazione.
- Nei Business il referente legale/delegato è composto da nome e cognome. Il ripensamento entro 14 giorni è disponibile solo per Consumer. Nei Fisso è obbligatorio scegliere cessazione completa oppure migrazione verso altro operatore.
- Lo spazio firma non viene mai compilato: il PDF prodotto deve essere stampato o firmato successivamente dal cliente.
- Tutti i dati testuali disegnati sul PDF sono normalizzati server-side in stampato maiuscolo con locale italiano, indipendentemente dal formato digitato nel frontend. Le baseline sono sollevate rispetto alle righe prestampate: offset standard 2,2 pt e CF 1,6 pt. Il numero dell'utenza da disdire è evidenziato in Helvetica Bold 14 pt, spostato 5 pt a destra e sollevato di 9,3 pt per aumentare il distacco inferiore dalla riga prestampata.
- I campi sono disegnati a coordinate fisse sui quattro template originali inclusi nel bundle della Function. La generazione è deterministica con `pdf-lib`; non richiede API OpenAI, OCR o interpretazione AI a runtime.
- Lo storico globale mostra Consumer come nome, cognome e CF; Business come ragione sociale e P.IVA; per entrambi espone anche il numero cessato. Il PDF resta privato e può essere visualizzato, riscaricato o stampato tramite signed URL temporaneo restituito dal backend.
- `Duplica dati` consente esclusivamente la scelta SIM/Fisso all’interno dello stesso cluster dell’originale. Il backend restituisce lo snapshot validato della singola pratica; i record precedenti alla migration `064`, privi di snapshot, restano visualizzabili ma non duplicabili automaticamente.
- Prima di ogni nuova compilazione la pagina mostra le quattro tipologie di disdetta; dopo la scelta mostra soltanto la ricerca anagrafica obbligatoria, con il modulo scelto indicato. Il form si apre direttamente dopo la selezione di un risultato oppure dopo una ricerca riuscita senza risultati: in quest’ultimo caso mostra «Nessuna anagrafica trovata» e parte vuoto per la compilazione completa. Errori o ricerche non valide non sbloccano il form; cambiare ricerca azzera cliente e dati, mantenendo il tipo scelto. `Cambia modulo`, disponibile anche durante la ricerca, torna alle quattro scelte e azzera la ricerca precedente. La selezione CRM precompila i soli dati disponibili, sempre modificabili. Anche `Duplica dati` richiede prima la scelta SIM/Fisso nello stesso cluster, poi la ricerca del cliente dello storico: lo snapshot viene recuperato solo dopo aver selezionato la stessa anagrafica; senza corrispondenza si segue la compilazione ordinaria.
- La ricerca anagrafica è autenticata e legge `cf_piva`, `ragione_sociale`, `nome_referente`, cellulare e indirizzo dalla tabella condivisa `anagrafica`, senza modificarla. La separazione nome/cognome è best-effort; documento, CAP, utenza e dati mancanti devono essere verificati o completati manualmente dall’operatore.

### Compilatore Subentri (18/10/2026)

- Applicazioni → Compilatore Subentri → Mobile/Fisso. Fisso disabilitato. Cinque categorie Mobile. `mobile_microbusiness_privato` è pubblicata. `mobile_privato_privato`, `mobile_privato_microbusiness`, `mobile_microbusiness_microbusiness` e `mobile_1928_privato` sono incluse nel rilascio del 22/11/2026.
- Popup prima delle ricerche aggiornato il 21/11/2026 con il testo del proprietario su cedente e cessionario, i sei punti per il nuovo intestatario Micro Business e il percorso Portale ASK → Windtre POS → Variazione Fisso/Mobile → Subentro (tab arancione). Il corpo scorre su schermi bassi e lascia visibili i pulsanti. Indietro resta alle categorie.
- Per i quattro tipi con modulo, due ricerche distinte per identificativo completo. Il soggetto Microbusiness usa P.IVA di 11 cifre e cluster Business. Ogni soggetto privato usa CF personale di 16 caratteri (anche omocodia) e cluster Consumer/Turista. Validazione condivisa browser/server; nessuna ricerca per nominativo, parziale o wildcard. Dopo la selezione spariscono barra, istruzioni e stato «Selezionato»: compare l’intestatario in evidenza con P.IVA/CF e piccolo tasto Annulla. Annulla riapre solo quella ricerca, svuota il codice e invalida il form conservando l’altra selezione. Entrambe devono risolversi con selezione o ricerca riuscita senza risultati; in assenza si compilano manualmente i dati del solo soggetto non trovato. Errori/risposte malformate bloccano; versioni delle ricerche impediscono risposte tardive dopo modifica/reset. La ricerca resta in sola lettura.
- Dal salvataggio Subentri del 22/11/2026, nei quattro percorsi con modulo sia Invia pratica sia Compilazione standard censiscono cedente e cessionario assenti in Anagrafiche per CF/P.IVA, senza sovrascrivere righe esistenti. Consumer per il privato, Business per il titolare di P.IVA. Si riusano nome o ragione sociale, referente per l’impresa, recapito e indirizzo pertinente quando presenti. Il recapito d’impresa e la sede legale prevalgono per le società. Dati mancanti restano vuoti. Documenti, IBAN, consensi, dichiarazione, numerazioni e codice cliente restano nel Subentro. Nessun recupero retroattivo, 1928 escluso. La RPC INVOKER service-only `subentri_finalizza_con_anagrafiche` rende atomici i nuovi inserimenti e lo stato generato dopo la verifica dei file. Usa il vincolo CF/P.IVA esistente, controlla anche gli identificativi legacy con trim e case-insensitive e conserva i duplicati preesistenti. Nessun cambio a schema, trigger, RLS o grant di Anagrafiche/CC.
- **Privato a Privato** mostra il riepilogo fornito dal proprietario e, dopo Prosegui, il popup mortis causa con Sì/No espliciti. Chiudere il popup non sceglie un caso. Entrambi i CF devono essere distinti. Le sezioni Partita IVA/Impresa del modulo WindTre restano vuote. Per mortis causa il recapito del cedente può mancare e il limite è quattro numeri: la prima pagina è il modulo WindTre e la seconda è il primo foglio della dichiarazione di notorietà. Il dichiarante usa anagrafica e residenza del cessionario, luogo/data della sottoscrizione, domicilio facoltativo e testo obbligatorio dell’operatore entro le sei righe del modello. Firme a mano. Lo storico espone il tipo e l’indicazione mortis causa. La duplicazione chiede di nuovo la scelta e non restituisce testo o domicilio della dichiarazione.
- **Privato a Microbusiness** mostra il riepilogo con visura camerale e percorso ASK fino a Subentro Consumer-Microbusiness (tab nero), poi lo stesso popup Sì/No per mortis causa. Il cessionario sceglie il tipo Microbusiness. Per l’impresa, ragione sociale, recapito e sede legale si compilano nel blocco Imprese e la residenza della persona resta separata. Il professionista/artigiano usa la P.IVA nel blocco persona. In anagrafica, l’indirizzo Business alimenta solo la sede legale. Il dichiarante mortis causa è il professionista o il delegato e il PDF segue lo stesso schema a due pagine. Il CF personale può coincidere con il cedente nel caso ordinario con cessionario identificato da P.IVA. Storico con P.IVA ed eventuale ragione sociale.
- **Microbusiness a Microbusiness** mostra il riepilogo con le due visure e il percorso ASK fino a Subentro (tab arancione), poi chiede Sì/No per mortis causa. Ricerca di entrambe le parti in Business per P.IVA, con due P.IVA distinte. Entrambi i tipi Microbusiness si scelgono esplicitamente. Per l’impresa si compila il riquadro Imprese, per professionista/artigiano si riporta la P.IVA nel riquadro persona. La dichiarazione usa la persona del cessionario come dichiarante. Il limite mortis è di quattro numeri per due pagine. Lo storico espone le due P.IVA e la duplicazione le ricerca entrambe.
- **1928 a Privato** segue il riepilogo fornito dal proprietario con nuova SIM Consumer, PEC ricevuta dal punto vendita e ASK Windtre Business Pos → Passaggio da P.IVA vs CF (tab arancione). Prosegui apre **Procedura invio PEC** con `procedura-invio-pec-1928.pdf` incluso nel bundle della Function. Continua si abilita dopo l’azione Apri PDF per stampare o Scarica PDF. La pratica è solo documentale, con tre gruppi obbligatori: identità e tessera sanitaria del rappresentante legale, visura dell’azienda, identità e tessera sanitaria del nuovo intestatario. La dichiarazione aziendale passa per PEC. Il flusso non chiede mortis causa, ricerca clienti o dati del modulo. Conferma e chiudi pratica verifica i byte dei tre gruppi e imposta archiviato. Solo Allegati nello storico, nessuna generazione PDF, duplicazione o invio esterno.
- Il cedente Microbusiness distingue impresa, con ragione sociale e telefono, e professionista/artigiano, con P.IVA nel blocco persona. Dati pertinenti obbligatori, località e data di sottoscrizione facoltative; data odierna Europe/Rome modificabile/cancellabile. Nascita/rilascio non futuri e rilascio non precedente alla nascita. Nessun codice domiciliazione.
- Da 1 a 100 numerazioni italiane distinte, normalizzate senza +39/0039: quattro per pagina, modulo ripetuto con stessi dati e soli numeri successivi. Dal 26/11/2026 il codice cliente WindTre è obbligatorio e ammette fino a 10 caratteri stampabili WinAnsi, con maiuscole/minuscole, zeri iniziali, punti e simboli conservati. Il compilatore lascia visibile il valore intero e ne segnala il superamento alla conferma. La validazione condivisa blocca sia la creazione sia la generazione dalle bozze già salvate oltre il limite. Un carattere per casella nelle dieci caselle originali. Le pratiche già generate restano consultabili nello storico. Nessuna firma generata, gli altri dati sono stampati in maiuscolo nero. Prestampe carta/mandato e blocchi non pertinenti non compilati.
- Solo IBAN oppure bollettino. IBAN con checksum, anche estero; in quest’ultimo caso si sostituiscono solo IT/caselle della riga IBAN. Sottoscrittore e intestatario conto distinti, copie esplicite tramite pulsanti. I sei consensi richiedono Sì/No, mai preselezionati.
- Per i quattro tipi con modulo, sotto luogo e data: scelta obbligatoria senza default fra `invia_pratica` (Invia pratica: archivia PDF e allegati obbligatori nello storico CRM) e `standard` (Compilazione standard: genera/archivia soltanto PDF). Upload visibile e obbligatorio solo dopo la prima scelta; passando a standard si svuotano i file selezionati. Nessun invio esterno. Modalità persistita/immutabile nella bozza, esposta nello storico; standard senza tasti Allegati. Duplicare richiede nuova scelta di modalità.
- `gestisci-subentri`: bozza privata per operatore con UUID idempotente e manifest immutabile (categoria, nome, MIME, dimensione, SHA256); massimo 12 file, quattro per gruppo, PDF/JPEG/PNG da 4 MiB ciascuno. Per Invia pratica, Microbusiness a Privato richiede identità, tessera sanitaria e visura. Entrambi i flussi con cedente privato richiedono l’identità di cedente e cessionario. Privato a Microbusiness richiede anche la visura camerale del cessionario. Microbusiness a Microbusiness richiede identità e visura camerale per ciascuna parte, in categorie distinte. Mortis causa aggiunge il certificato di morte al manifest. Standard accetta manifest vuoto e rifiuta upload diretti. Nel caso mortis causa il certificato si aggiunge a parte alla pratica standard. Per compatibilità i client precedenti senza modalità seguono Invia pratica, con hash delle bozze invariato. Identità/tessera devono comprendere fronte e retro in un PDF o immagini separate. Il server verifica formato/byte/SHA256 e presenza prima di generare e pubblicare nello storico autenticato globale.
- Retry senza sovrascritture, path stabili, PDF identico con timestamp bozza. Un errore nel link temporaneo non annulla una generazione riuscita. Storico con PDF, allegati e duplicazione; snapshot solo dopo nuove ricerche con gli stessi due CF/P.IVA. Consensi, modalità e allegati non duplicati.
- L’archivio Subentri è isolato e mantiene RLS e grant service-only. Migration iniziale applicata e pubblicata il 18/10/2026. La migration del 21/11 è stata applicata e riletta in produzione il 22/11 con autorizzazione esplicita, prima del push unico.

### CF/PIVA → Cluster
- CF italiano (16 char, regex con caratteri omocodia) → `Consumer`
- P.IVA (11 cifre + Luhn IT) → `Business`
- Nessuno dei due → errore "verifica il dato" (no fallback)
- `Turista` → forza `categoria=Mobile`, `offerta="Untied - Call Your Country"`. Accettato solo da `crea-vendita-pratica-carrello.js`.

### Campi anagrafici obbligatori
Sia UI (`validateClienteData` in `upload-contratti-vendita.html`) sia backend (`crea-vendita-pratica-carrello.js`) **bloccano** la pratica se uno qualsiasi di questi campi e' vuoto o malformato:
- `cf_piva`, `cluster`, `ragione_sociale` (sempre obbligatori)
- `nome_referente`
- `cellulare`
- `email` (formato verificato con regex)
- `provincia`, `comune`, `via`, `civico` (indirizzo completo obbligatorio)

L'email viene normalizzata in lowercase. Nota: nel backend il flag `allowStrictContacts` controlla la severita' (oggi `false` per backwards compat con vecchi consumer della API).

### OCR sovrascrive sempre i dati anagrafici esistenti
Quando l'utente carica un PDA + sceglie "Analizza con AI", i dati estratti dall'OCR **sovrascrivono sempre** i valori dei campi del form, anche se l'anagrafica esiste gia' a DB con valori precedenti. Razionale: il PDA appena firmato e' la fonte di verita' piu' recente, l'anagrafica e' "always fresh".
- Implementazione: `applyOcrToAnagrafica` overwrite incondizionato + salva `runtimeState.lastOcrData`.
- Se l'utente clicca "Cerca cliente" dopo l'OCR, il risultato DB viene comunque sovrascritto da `lastOcrData` (re-applied in `cercaCliente`).
- `lastOcrData` viene azzerato quando si reset il form contratto (nuovo contratto nello stesso carrello).

### Categorie ammesse al flusso PDA
- Costante `CATEGORIE_PDA = ['Mobile', 'Customer Base', 'Fisso']`.
- Per queste 3 categorie il PDA (contratto PDF) e' obbligatorio e viene caricato allo step 1 del wizard in staging (`temp/<temp_session_id>/pda_<rand>.pdf`); poi promosso a `<cartella_pratica>/contratto_<categoria>.pdf` al submit. Più contratti della stessa categoria usano nomi progressivi (`contratto_<categoria>_2.pdf`, `_3.pdf`, ecc.).
- Energia richiede solo `copia_bolletta`. Allarmi e Assicurazioni saltano PDA, Firma e Documenti.
- L'OCR del PDA e' opzionale: il bottone "Continua senza AI" salta la chiamata a Claude API ma carica comunque il file in staging.

### Step Firma (solo categorie PDA)
- Solo per Mobile / Customer Base / Fisso il wizard chiede tra step Contratto e step Documenti la modalita' di firma: `elettronica` o `cartacea`. Il valore finisce in `vendita_contratti.tipo_firma` (vincolato dal CHECK constraint).
- `elettronica`: nessun upload aggiuntivo. Il PDA originale gia' in staging diventa l'unico `contratto.pdf` in cartella pratica.
- `cartacea`: nello step Documenti compare un upload "Contratto firmato" obbligatorio. Il file viene caricato a parte tramite `/upload-vendita-documento` con `tipo_documento='contratto_firmato'` e salvato come `<cartella_pratica>/contratto_firmato_<categoria>.pdf` (affianca il PDA originale); anche questo nome diventa progressivo quando la categoria ricorre più volte.
- Per Energia/Allarmi/Assicurazioni lo step Firma e' saltato e `tipo_firma` resta NULL nel DB.

### Punteggi (anti-tampering)
- **Seconda linea Fisso (rettifica autorizzata31/10/2026)**: l'opzione di catalogo `2° Linea` vale **1,50 punti gara** (`punteggio_gara` e legacy `punti_base`), anche per tutti i contratti gia registrati senza limiti di mese, punto vendita o stato. Rettificare il solo componente gara opzione e lasciare al trigger il ricalcolo di totali/legacy, conservando offerta, Extra Gara P.IVA (1,00), stati e altre opzioni. Script dati transazionale `database/configura_punteggio_seconda_linea.sql`, preflight di default, audit delle variazioni e contesto verifica protetto/ripristinato per non accodare riesami o notifiche. Applicata e riletta production31/10: 9 contratti allineati, 7 corretti da1 a1,50 (6ottobre/1luglio), 2 gia corretti; audit7contratti+1catalogo, verifiche/notifiche/altri dati identici. Non e una migration schema; nessuna modifica a tabelle/RPC/policy condivise CC.
- Il **frontend NON deve mai mandare i punteggi**. I campi sono esclusi dall'allowlist di `gestisci-vendita-contratto`.
- Il server legge dal catalogo i quattro componenti gara/extra. `parseRequiredScore()` accetta lo zero reale ma blocca `null`, stringa vuota e valori non numerici.
- Alla creazione, dopo l'INSERT, `assertPersistedContractScores()` confronta i componenti attesi con la riga restituita da Postgres e verifica anche totali/colonne legacy. Una divergenza fa fallire la richiesta e attiva il rollback compensativo della pratica ancora in bozza.
- In Verifica Contratti, se offerta/opzione non cambiano i relativi componenti restano quelli già presenti a DB; se l'ID cambia, il backend rilegge il catalogo. Anche la riga post-UPDATE viene verificata.
- Trigger `vendita_calcola_punteggio_totale` ricalcola i totali su ogni INSERT/UPDATE. Migration `058` aggiunge tre CHECK non aggirabili e audit permanente delle variazioni.
- **Bonus Assicurazione Annuale**: vale 0,5 ed è parte dello snapshot `punteggio_gara_opzione`, non del catalogo opzioni. La configurazione è letta in modalità fail-closed: se manca o non è numerica la creazione/modifica interessata viene bloccata, mai degradata silenziosamente a zero.
- **Audit production 26/07/2026**: 247 contratti di luglio, tutti controllati; zero incoerenze strutturali e zero cataloghi mancanti. Gli 8 contratti con totale 0 sono legittimi: 7 `Sim Convergente *INTERNA*` e 1 `CB Caring - MOBILE`, tutte offerte con punteggio catalogo 0. L'analisi della regola bonus ha trovato 3 Assicurazioni Annuali create dopo l'attivazione del bonus ma poi riallineate al solo catalogo base dal vecchio fix: migration `060` le ha corrette da 1,5 a 2,0 punti totali. Altri 7 Mobile avevano correttamente 1 punto opzione ma `opzione_id`/nome persi: tutti i PDA indicano Iliad Italia e migration `061` ha ripristinato i metadati senza cambiare il punteggio.

### Validazioni categoria-specifiche (in `crea-vendita-pratica-carrello.js → validateCategorySpecificRules`)
- **Fisso**: `tipo_attivazione` IN ('Nuova Attivazione','Portabilita'); `apri_chiudi` Si/No; se Sì → `intestatario` IN ('Stesso intestatario','Intestatario diverso'). Al passaggio step 2 → step Firma il wizard apre un popup che richiede 2 campi obbligatori: `prezzo_fisso` (numerico >= 0) e `convergenza` IN ('Mobile','L&G','Allarme','Assicurazione','Sim Interna','NO Convergenza','Coupon'). La `convergenza` è enforced anche a livello DB con CHECK constraint (vedi migration 017).
- **Allarmi**: `modalita_pagamento` IN ('Finanziamento','Anticipo')
- **Fisso FWA Indoor** (offerta nome contiene "fwa" + "indoor", case-insensitive): logica speciale dal 2026-06-27. `dispositivo_associato` è **forzato a Si e non modificabile** (il modem c'è sempre). `tipo_acquisto` è **forzato a 'VAR' e non modificabile** (modem sempre a rate, mai finanziamento). Mostra solo IMEI, Prezzo Device, Tipo Acquisto (locked VAR). **Nasconde** Kolme + Smartphone Reload + modalita + Finanziaria (non rilevanti per il modem FWA). OCR estrae `imei` da "Seriale/IMEI:" o "SERIALE MODEM" + `prezzo_device` da "prezzo pari a X,XX euro" o "cede l'importo di X,XX euro" (virgola → punto). `tipo_acquisto` e `smartphone_reload` restano null nell'OCR, il client/server forzano `tipo_acquisto='VAR'`. Backend `crea-vendita-pratica-carrello.js` forza server-side `tipo_acquisto='VAR'`, `finanziaria=null`, `kolme=null`, `smartphone_reload=null`, `smartphone_reload_modalita=null` per offerte FWA Indoor (safety net contro client legacy).
- **Dispositivo** (solo se `vendita_offerte.abilita_dispositivo=true` E `dispositivo_associato=true`):
  - `imei` regex `^\d{15}$`
  - `fascia_prezzo` obbligatoria. Dal 2026-06-26 **non è più una dropdown a range** (`0-249`/`250-599`/...) ma un **input testo numerico libero** che contiene il **prezzo puntuale del device in euro** (es. `399.90`, `1509.90`). Auto-compilato dall'OCR del PDA (campo `Prezzo device: X.XX euro`). Validazione wizard: regex `^\d+(\.\d{1,2})?$` (virgola viene normalizzata a punto). Colonna DB `vendita_contratti.fascia_prezzo` è già `text`, nessuna migration. Il nome del campo a DB è mantenuto per compatibilità storica/dashboard pezzi; semanticamente ora è "prezzo device"
  - `tipo_acquisto` IN ('VAR','Finanziamento'); se Finanziamento → `finanziaria` IN ('Findomestic','Compass'). Auto-compilato dall'OCR (riconoscimento via 3 segnali concordi titolo+sezione+riga SIM del PDA WindTre). `finanziaria` resta manuale (non presente nel PDA)
  - `kolme` boolean obbligatorio. Resta manuale (non presente nel PDA)
- **Energia**: il wizard raccoglie e conferma il `pod_pdr`. In Verifica il CSV propone il numero e il tipo pratica per quel punto di fornitura. L’Ex Fornitore è un campo facoltativo modificabile a mano.
- **Assicurazioni**: `modalita_pagamento_assicurazione` IN ('RID','Carta di Credito','Carta di Debito') e `ricorrenza_assicurazione` IN ('Mensile','Annuale'), entrambi obbligatori (CHECK DB su migration 021). Sono colonne separate dal `modalita_pagamento` di Allarmi.
- **Mobile / Customer Base**: 2 checkbox `reload_exchange` + `reload_forever` (migration `035`). Entrambi boolean NOT NULL DEFAULT false. Allineati esteticamente sotto la dropdown Offerta nel wizard, visibili solo per Mobile/Customer Base. Catalogo `vendita_reload` non più gestito (vedi "Note operative consapevoli").

Dal13/11/2026, in Upload, la lettura PDA precompila le due spunte indipendenti
`reload_exchange`/`reload_forever` da Opzioni/servizi nel riquadro contrattuale
DATI DELLA SIM WINDTRE, anche Pack 5G Reload exChange e Reload Forever Basic.
Condizioni generali, prevalidazione e SMARTPHONE RELOAD SI/NO non sono prove.
OCR nullable; il parser testuale conferma la presenza, mentre un No testuale
richiede accordo AI; letture incomplete/discordanti restano incerte e non
attivano spunte. Ogni modifica manuale, anche ripetuta o da nessuna selezione,
richiede MiroxUI.confirm; durante attesa/annullamento resta il valore precedente.
Restore/carrello e nuove PDA non aprono conferme; risposte obsolete vengono
scartate al cambio PDA/contratto/offerta/cluster/categoria/reset. La gestione
Reload Forever estende il flusso a Verifica Contratti come descritto nella regola
dedicata; Smartphone Reload, Exchange e notifiche restano separati. Pubblicato13/11 con `637643a`, CI `43409260251` Linux/Windows verde (775test) e Netlify `6af6e630ffdc19707b029587` online. Verifica HTTP di12risorse, script/stili inline, PrettyURL e4API401 senza JWT riuscita.

- **Smartphone Reload** (solo se `dispositivo_associato=true`, migration `035`): risposta alla riga "È stata richiesta l'attivazione contestuale dell'opzione SMARTPHONE RELOAD SI [X] NO [X]" del PDA WindTre. `smartphone_reload` boolean NULL (true=Si, false=No, NULL=non specificato). Auto-compilato dall'OCR. Se `smartphone_reload=true` allora `smartphone_reload_modalita` text NOT NULL CHECK IN ('Mantenere attivo','Disattivazione cliente') — **manuale operatore** (non estraibile dal PDA). CHECK DB di coerenza: modalita IS NULL ⇔ smartphone_reload IS NOT TRUE. Nell'upload, quando la PDA rileva Smartphone Reload oppure l'operatore seleziona Si, si apre un popup con Disattivazione cliente e Mantenere attivo. La scelta manuale alimenta la modalità già esistente; chiudere lascia la scelta vuota e blocca l'avanzamento, il pulsante Scegli gestione riapre il popup e permette di correggere. Bozze e carrello conservano le scelte già fatte; risposte tardive non si applicano a PDA o contratti diversi.

### Origine pratica (CHECK constraint su `vendita_pratiche`)
`appuntamento_callcenter`, `contatto_callcenter_entro_10_giorni`, `spontaneo`

### Consenso privacy GDPR (dal 2026-06-26, migration 034)
- Ogni pratica creata da Upload Contratti richiede una dichiarazione privacy valida in `vendita_consensi_privacy` per l'`anagrafica_id`. Il backend `crea-vendita-pratica-carrello.js` richiede `stato='confermato'`, una delle due versioni informative v6 correnti, scadenza futura e nessuna revoca.
- Il wizard `upload-contratti-vendita.html` intercetta il submit `btnInviaPratica` e, prima di POST al carrello, fa il pre-step:
  1. `garantisci-anagrafica` → ottiene `anagrafica_id` (upsert)
  2. `check-consenso-privacy?anagrafica_id=...` → **dedupe 24 mesi + versioni v6 correnti**: se valido, salta tutto e propaga `consenso_id` al carrello
  3. Altrimenti modale 2 scelte (`OTP via SMS` consigliato, `cartaceo` fallback)
- Validità massima: 24 mesi dalla conferma, calcolata nelle due functions con `addMonthsClamped`. La migration `055` accorcia anche i record storici che superano tale termine.
- Backend valida `consenso_id` opzionalmente passato dal client come **anti-tampering**: deve corrispondere al consenso attivo per quell'anagrafica.
- `consenso_contratto` rappresenta la presa visione dell'informativa, non la base giuridica del contratto. `consenso_marketing` è facoltativo, separato e revocabile per canale; è però obbligatorio esprimere esplicitamente una delle due scelte ACCONSENTO/NON ACCONSENTO prima del download cartaceo o dell'invio OTP.

### Reinserimento contratti (dal 2026-06-25, migration 033)
**Correzione Fisso31/10/2026**: il Day by Day conserva soltanto l'inserimento originale nel giorno iniziale. Nell'Avanzamento Mensile Standard/P.IVA/Extra un reinserimento Fisso inviato conta con i propri pezzi e punti secondo gli stati e la tecnologia gia previsti (FTTC soltanto Attivo nel mese di attivazione); KO escluso. Il flag `reinserimento_fisso_finalizzato` distingue i reinserimenti inviati dalle bozze senza join browser a `vendita_pratiche`, nascosta da RLS. Il passaggio bozza -> inviata mette in KO il solo contratto Fisso indicato come origine, conserva un KO preesistente e il suo motivo, registra audit e finalizza il flag nella stessa transazione. Upload fallito/rollback non tocca l'origine. Un'origine puo avere un solo successore finalizzato; per un ulteriore tentativo si seleziona l'ultimo Fisso idoneo, anche se era gia un reinserimento. Le altre categorie e le Gare Individuali conservano i filtri esistenti. Migration additiva necessaria prima del frontend; nessun cambio a tabelle o autorizzazioni condivise CC. Applicata production come `20261031123549`; aggiornamento del solo flag protetto dal contesto transazionale `mirox.verifica_commit`, ripristinato subito, per evitare invalidazione documentale e accodamenti. Nessuna modifica alle RPC esistenti. Pubblicata31/10 con `f9b6476`, CI615/615 e HTTP/asset/API verificati; fonte `docs/STATO_LAVORO.md`.

Quando una pratica va in KO post-vendita (o `Rifiutata`/`Annullata`/`In lavorazione` per Energia) e viene ricaricata come pratica nuova dopo qualche giorno, la dashboard mensile dei pezzi rischierebbe il **doppio conteggio** (KO + reinserita = 2 pezzi quando è 1 sola vendita). Per evitarlo:

**Schema** (migration 033 su `vendita_contratti`):
- `stato_inserimento` text NOT NULL DEFAULT `'inserimento'` CHECK IN (`'inserimento'`,`'reinserimento'`)
- `reinserimento_di_contratto_id` uuid NULL REFERENCES `vendita_contratti(id)` ON DELETE SET NULL
- CHECK di coerenza: `'reinserimento'` ⇒ FK NOT NULL; `'inserimento'` ⇒ FK IS NULL
- Indice composto `(anagrafica_id, categoria_id, data_contratto DESC)` per il lookup; indice parziale su `reinserimento_di_contratto_id` per il drill-down inverso

**Flusso wizard** (`upload-contratti-vendita.html`):
1. All'apertura dello **step 3 (Dati contratto)** il wizard chiama `checkReinserimento(anagrafica_id, categoria_id, categoria_nome)` se la coppia (anagrafica, categoria) non è già stata verificata in sessione (`runtimeState.lastReinsCheckKey`)
2. La funzione fa due query: prima recupera i contratti `vendita_contratti` del cliente per quella categoria nello **stesso mese solare corrente** (timezone `Europe/Rome`, estremi del mese calcolati con offset distinti per gestire correttamente i cambi ora legale di marzo/ottobre; per le altre categorie `stato_inserimento='inserimento'`, senza catene; per Fisso anche reinserimenti finalizzati, escludendo origini gia sostituite), poi recupera dalla tabella post-vendita appropriata gli stati che fanno scattare il popup. Un contratto del mese precedente viene sempre trattato come inserimento nuovo
3. Mapping categoria → tabella → stati trigger:
   - **Fisso** → `post_vendita_controllo_fissi.stato` IN (`KO`,`In Attivazione`)
   - **Energia** → `post_vendita_controllo_lg.stato` IN (`Rifiutato`,`Annullato`,`Nuovo`,`In lavorazione`,`In attivazione`) (tutto tranne `Attivato`/NULL)
   - **Allarmi** → `post_vendita_controllo_allarmi.stato` IN (`KO`,`In Attivazione`)
   - **Assicurazioni** → `post_vendita_controllo_assicurazioni.stato` = `KO`
   - Mobile / Customer Base → no check (nessuna tabella post-vendita)
4. Se ≥1 candidato → popup modale (riusa `loadingOverlay`) con elenco (radio: data, offerta, eventuali numero contratto/POD, stato post-vendita) + 2 bottoni `Sì, è un reinserimento` / `No, è un inserimento nuovo`
5. La scelta finisce in `runtimeState.pendingReinserimento` (`{contratto_id, descrizione}` o `null`), poi nel draft del carrello (`stato_inserimento`, `reinserimento_di_contratto_id`)
6. In carrello: chip arancione **Reinserimento** se `stato_inserimento='reinserimento'`. Il popup non si rimostra per la stessa coppia (anagrafica, categoria); reset alla prossima `resetContractFields()` (multi-contratto: l'utente può aggiungere un secondo contratto Fisso dello stesso cliente che viene ri-chiesto)

**Backend** (`crea-vendita-pratica-carrello.js`):
- Default `stato_inserimento='inserimento'` se non passato; CHECK enum
- Se `'reinserimento'`: valida `reinserimento_di_contratto_id` come UUID, verifica che esista e appartenga alla **stessa anagrafica**, **stessa categoria** e **stesso mese solare Europe/Rome**, quindi ricontrolla nella tabella post-vendita lo stato ammesso per quella categoria (errori 400 altrimenti)
- Se `'inserimento'`: forza `reinserimento_di_contratto_id=null` (idempotente)

**Dashboard**: Day by Day conserva solo gli originali nel giorno iniziale, anche se KO; Gare Individuali continua a escludere i reinserimenti. La correzione31/10 include nell’Avanzamento Mensile i soli reinserimenti Fisso finalizzati secondo stato/tecnologia, anche nei PNG e Target; le altre categorie mantengono l’esclusione. In `moduli/dashboard_pezzi.html` l'export PNG usa `html2canvas@1.4.1`: Gare Individuali espone un download per ciascuna scheda operatore e cattura soltanto quella scheda; Avanzamento Mensile espone un unico download che cattura insieme le due tabelle del mese selezionato. I pulsanti di download non devono comparire nel PNG. La metrica `TELEFONI CB` di entrambe le dashboard mensili è allineata dalla migration `072` al KPI Customer Base Consumer: conta soltanto `Telefono Incluso`, `dispositivo_associato=true` e `tipo_acquisto` VAR/Finanziamento; Cambi Piano e Caring sono esclusi dal numero telefoni; la gara CB di ottobre aggiunge un requisito indipendente sui cambi piano, tramite il DSL mensile documentato sopra. Metrica derivata "tasso di rilavorazione = reinserimenti / inserimenti totali" ancora da implementare.

### Controllo Fissi (post-vendita)
- Tabella: `post_vendita_controllo_fissi` (vedi Mappa Supabase → Post-Vendita).
- **Trigger automatico** `trg_vendita_contratti_to_controllo_fissi`: conferma completa Fisso crea direttamente In Attivazione, con quattro dati da vendita_contratti. UNIQUE contratto_id idempotente. Fallback Da completare soltanto per client legacy durante il rilascio additivo; nuovo frontend/backend richiedono i dati in Verifica.
- **Stati ammessi** (CHECK `pvcf_stato_chk`): Da completare (legacy), In Attivazione, Attivo, KO. Nuovo flusso entra direttamente In Attivazione; data effettiva obbligatoria per Attivo, KO azzera attivazione prevista. Ripristino admin da Attivo/KO a In Attivazione, con audit/azzeramento data attivazione/motivo KO, invariato. Lo storico non viene avanzato automaticamente.
- **Quattro dati**: codice_cliente_fisso, tecnologia_fisso, codice_contratto e codice_pos_fisso9001415852 sono precompilati/convalidati nella Verifica, readonly nel riepilogo Fisso. Numero fisso e attivazione prevista restano facoltativi nel follow-up.
- **Tecnologia postvendita legacy** (CHECK pvcf_tecnologia_chk): FTTC/FWA OUT/FWA IN/FWA VOCE/FTTH_OF/FTTH_FWCOP conservati come famiglie per report/CSV. Etichetta e filtro UI usano vendita_contratti.tecnologia_fisso, incluso suffisso Professional Box, con fallback alla famiglia per gli storici non ricostruibili.
- **Cod. POS**: nuovo flusso sempre9001415852, anche sullo storico; CHECK legacy conserva entrambi i valori per compatibilita. Distinto da vendita_contratti.codice_rivenditore, che mantiene il negozio originale e le regole dei report.
- **Chat note**: array JSONB `storico_chat = [{timestamp, message, autore}]` — stesso pattern di `segnalazioni.storico_chat`.
- **UI solo Riepilogo**: filtri Cluster/Tecnologia completa/Stato e ricerca mutuamente esclusiva, default In Attivazione. Anche Da completare legacy consultabile dal filtro stato, senza form di completamento. Statistiche In Attivazione/Attivati nel mese/KO nel mese conservate; quattro dati readonly, modifiche in Verifica.

### Controllo L&G (post-vendita Energia)

L’upload condiviso in Verifica Contratti alimenta anche gli esiti in Controllo L&G. Le regole sotto descrivono l’import storico dalla pagina Controllo L&G.
- Tabella: `post_vendita_controllo_lg` (vedi Mappa Supabase → Post-Vendita).
- **Trigger automatico** `trg_vendita_contratti_to_controllo_lg`: alla conferma verifica di un contratto Energia (UPDATE `vendita_contratti.stato_controllo` da `da_controllare` a `controllato`) viene creata una riga in `post_vendita_controllo_lg`. Idempotente grazie a UNIQUE su `contratto_id`.
- **Campi colonna** (UI `moduli/controllo_lg.html`, tabella diretta senza popup dettagli): Data Inserimento (`vendita_contratti.data_contratto`), Ragione Sociale, CF/PIVA, Numero Contratto (`vendita_contratti.numero_contratto_energia`, compilato in verifica), POD/PDR (`vendita_contratti.pod_pdr`), Ex Fornitore (`vendita_contratti.ex_fornitore`, compilato in verifica), Contatto (`anagrafica.cellulare`), Operatore (`profili.nome` via `vendita_contratti.operatore_id`), Stato (`post_vendita_controllo_lg.stato`). L'elenco e' ordinato sulla stessa Data Inserimento mostrata, dalla pratica piu' recente alla piu' datata; usa come fallback `vendita_contratti.created_at` e poi la data della riga L&G.
- **Filtri elenco**: Cluster, Operatore, Stato, Mese e Anno sono combinabili; il filtro Operatore e' popolato soltanto con i profili effettivamente presenti nei contratti caricati. La ricerca testuale resta mutuamente esclusiva con tutti i filtri e li azzera quando viene digitata.
- **`stato`**: text NULLABLE senza CHECK constraint (l'utente vuole flessibilita' nel caso il portale WindTre aggiunga stati nuovi). UI mostra "—" se NULL. Pillola colorata in base al valore (Attivato verde, Rifiutato rosso, ecc.).
- **Upload CSV WindTre** (bottone "📥 Carica CSV WindTre" nella tab Elenco):
  - Parser via PapaParse (CDN), separatore `;`, header riga 1.
  - **Match primario composito**: `Proposta di Contratto` + POD/PDR (CSV) ↔ `vendita_contratti.numero_contratto_energia` + `vendita_contratti.pod_pdr`. Gli header punto riconosciuti coprono sia una colonna combinata (`POD/PDR`, `POD o PDR`, `Codice POD/PDR`, `Punto di fornitura`) sia colonne separate `POD`/`PDR` e relative varianti `Codice`/`Numero`. PC uguali con punti differenti restano record indipendenti e aggiornano ciascun contatore.
  - **Fallback storico sicuro**: se il CSV non espone il POD/PDR, il match per sola PC e' ammesso esclusivamente quando quella PC identifica una sola riga Mirox. Una PC multipla senza punto, un punto CSV non presente tra i contratti della PC o un POD/PDR duplicato a DB non vengono aggiornati e finiscono rispettivamente nel report `Abbinamenti ambigui` / `POD/PDR non trovati`.
  - **Double check**: per cluster `Consumer` confronta `Codice Fiscale` (col E) con `anagrafica.cf_piva`. Per `Business` confronta `Partita Iva` (col F) **normalizzata con padding zeri a sinistra fino a 11 cifre** (il portale rimuove gli zeri iniziali).
  - **Sovrascrittura automatica**: se il match passa, lo `stato` viene aggiornato anche se gia' valorizzato (es. da `Nuovo` a `Rifiutato` dopo qualche giorno), salvo `esito_manuale_bloccato=true`.
  - **Aggregazione dei soli duplicati reali**: la priorita' `Rifiutato > Annullato > In lavorazione > In attivazione > Nuovo > Attivato` si applica soltanto a righe con la stessa coppia PC + POD/PDR. Non viene mai usata per comprimere punti di fornitura differenti sotto la stessa PC.
  - **Colonne dettaglio rifiuto** (`causale_stato_pratica`, `messaggio_esito_sap`, `causa_annullamento`) valorizzate **solo** se stato='Rifiutato' (azzerate altrimenti).
  - **Report finale**: popup con stat-card e tabelle dettagliate per PC assenti, POD/PDR non trovati, abbinamenti ambigui, CF/P.IVA discordanti, esiti manuali protetti, stati invariati ed errori di salvataggio.
- **Esito manuale admin-only** (migration `062`): il bottone `Esita manualmente` e' visibile solo agli admin. Richiede uno stato canonico e una motivazione di almeno 5 caratteri; salva `stato_origine='manuale'`, autore/data e `esito_manuale_bloccato=true`. L'elenco manuale include anche `NON TROVATO`, opzione esclusivamente admin con pillola fucsia e non appartenente alla gerarchia degli stati CSV. Tutti i futuri CSV saltano la riga e la elencano come protetta. `Riattiva aggiornamenti CSV` rimuove esclusivamente il blocco: lo stato resta manuale fino al successivo CSV valido, che lo sostituisce e riporta `stato_origine='csv'`. Il controllo ruolo e' duplicato in Netlify Function e trigger DB.
- **Icona occhio 👁️** in fondo alle righe con stato='Rifiutato': apre popup con i 3 campi dettaglio (causale/messaggio/causa). Per gli altri stati nessuna icona.

### Storage folder naming
- Contratti vendita: `Contratto_<RAGSOC_SAFE>_<DD_MM_YYYY>_<praticaIdShort6>` sotto `<YYYY>/<MM>/` (lowercase)
- Altri moduli: `MiroxFolder.build(old, new, date)` → `OLD_NEW_GG_MM_AA` (uppercase)

### Documenti
- L’identità è obbligatoria per Mobile, Customer Base e Fisso, indipendentemente dalle regole catalogo. Nel carrello si seleziona una sola volta. `upload-vendita-documento` sulle bozze crea un record e una copia fisica distinta per ciascun contratto soggetto della stessa pratica/anagrafica. Il primo mantiene il nome richiesto, gli altri aggiungono `_contratto_<uuid>`. INSERT batch atomico e rimozione dei soli file nuovi su errore. `finalize` verifica gli allegati obbligatori per contratto. Sulle pratiche inviate gli upload da Verifica Contratti restano specifici del contratto. Lo script di recupero dal 01/07/2026 Europe/Rome usa lo stesso perimetro di categorie. Copie indipendenti rispettano UNIQUE `(storage_bucket, storage_path)` e cancellazioni per contratto.
- Bucket: `contratti-vendita`
- Tipi gestiti: `documento_identita`, `permesso_soggiorno` (nuovo28/10 locale), `contratto`, `contratto_firmato`, `copia_bolletta`, `copia_sim_mnp`
- Regole con `campo_condizione='admin_config'` sono gestibili da UI admin
- Nome standard: `documento_identita.pdf`, `contratto_<categoria_slug>[_N].pdf`, `contratto_firmato_<categoria_slug>[_N].pdf` (solo per firma cartacea), `copia_sim_mnp.pdf`, `copia_bolletta.pdf`. `[_N]` parte da `_2` quando più contratti della stessa categoria condividono la pratica.
- Solo `application/pdf`, max 20 MB

---

## Modulo Call Center integrato (Fase 1, dal 2026-06-20)

Le 11 pagine CC storiche stanno in `moduli/call-center/` (`configurazione.html` è stata spostata sotto Admin Mirox il 2026-06-24). Le pagine storiche restano un **port pragmatico** dal CC prod. Anagrafiche è invece un modulo Post-Vendita in `moduli/anagrafiche.html`; dalla migration `070` condivide con il CC il solo trigger sintattico non bloccante su Comune/Provincia, approvato esplicitamente e senza modifiche a colonne, RLS o RPC esistenti.

### Cosa è stato modificato nel port (Fase 1 + harmonization 2026-06-24 + Admin split 2026-06-24)

1. **Redirect login**: `window.location.href='index.html'` → `'../../index.html'` (nei 11 HTML loggati + 4 JS: `js/auth.js`, `js/call-center-lead-outbound.js`, `js/prenota-interno-outbound.js`, `js/registra-chiamata-outbound.js`)
2. **Rimosso `index.html`** del CC (Mirox ha il proprio login alla root)
3. **Sidebar laterale CC RIMOSSA** (harmonization 2026-06-24): sostituita da `cc-header` (topbar + tabs orizzontali), generato dinamicamente da `js/cc-header.js`. Le tab sono filtrate per `pagine_accessibili` come la vecchia sidebar
4. **CSS DEDUPLICATO**: cancellata cartella `moduli/call-center/css/` (era duplicato byte-per-byte di `css/style.css`). Tutte le pagine CC ora referenziano `../../css/style.css` (single source of truth)
5. **Layout classes**: `.app-layout` → `.cc-layout`, `.main-content` → `.cc-main` (nuove classi in `css/style.css` senza margin-left della sidebar)
6. **Vecchio breadcrumb arancione rimosso**: era redundante con il bottone "Dashboard" nella nuova topbar
7. **`configurazione.html` ELIMINATA**: spostata fuori dal CC in `admin-call-center-config.html` (root). La tab Utenti è stata estratta in pagina separata `admin-utenti.html`. La vecchia chiave `configurazione` resta in `profili.pagine_accessibili` per coerenza col CC prod, ma non è più consumata da Mirox

### Componente JS `js/cc-header.js`

Esposto globalmente come `window.CcHeader`. API: `CcHeader.render(paginaChiavePerm)`. Genera in `#ccHeader`:
- **Topbar**: bottone "Dashboard" arancione (a sinistra) + logo Mirox (centro) + user chip + bottone logout (a destra)
- **Tab nav orizzontale**: 9 voci CC, filtrate per `profili.pagine_accessibili[perm]` (admin vede tutte). Tab corrente in evidenza arancione

### Compatibilità UI ancora presente (debito tecnico non bloccante)

Correzione sessione CC05/11/2026: `moduli/call-center/js/config.js` espone lo stesso client Supabase anche come `window.db`, richiesto da MiroxApi per leggere e rinnovare il JWT. Il solo `const db` lasciava le richieste degli slot senza Authorization, pur con disponibilita corretta nel DB. Riprodotto il difetto con configurazione/MiroxApi/client slot reali; regressione sulle tre pagine con sessione valida/scaduta,9–10chiusi e11aperto.649/649test verdi, nessun nuovo client/Auth, nessuna modifica a planning, flag, disponibilita SQL, schema, RPC, trigger o permessi. I componenti condivisi devono ricevere il client su window, senza duplicare la sessione.

Le pagine CC ancora usano:
- `Utils.toast/openModal/closeModal/showLoading/...` (in `moduli/call-center/js/app.js`) invece di `MiroxUI.*`

La creazione anagrafica in `registra-chiamata.html` passa da `AnagraficaHelper.cercaOcrea`, quindi è idempotente anche in caso di richieste concorrenti. Non restano `alert()`/`confirm()` nativi nei flussi CC controllati. La sostituzione integrale di `Utils.*` è un refactor estetico/architetturale facoltativo, non un difetto di sicurezza aperto.

### Accesso dalla dashboard Mirox

- **Solo via bottone topbar** "Call Center" — niente tab/card nella dashboard (scelta UX dell'utente: la dashboard è focus Vendita/Post-Vendita, il CC ha la sua sidebar interna come navigazione)
- **Redirect dinamico runtime**: al caricamento dashboard, il JS calcola la **prima pagina CC accessibile** per l'utente (ordine: registra_chiamata → elenco_chiamate → rilavorazione → call_center_lead_outbound → appuntamenti → prenota_interno → appuntamenti_oggi → esiti_appuntamenti → blacklist) e imposta `href` del bottone topbar a quell'URL diretto
- Il bottone Call Center compare per Admin o per chi ha almeno una delle chiavi CC di navigazione in `pagine_accessibili`. Appuntamenti Oggi richiede Admin o `appuntamenti_oggi`.
- **Bottone "Torna alla dashboard Mirox"** in cima a ogni pagina CC integrata: arancione, ben visibile (era un breadcrumb piccolo, ora è un bottone stilizzato — eccetto `prenota.html` pubblica)

### Chiavi permessi (riusate identiche al CC prod)

`registra_chiamata`, `elenco_chiamate`, `rilavorazione`, `call_center_lead_outbound`, `appuntamenti`, `prenota_interno`, `appuntamenti_oggi`, `esiti_appuntamenti`, `blacklist`. La chiave `configurazione` resta valida in DB (CC prod la usa) ma da Mirox la pagina è sotto Admin. Anagrafiche non è una chiave CC: è una card del tab Post-Vendita per ogni account CRM attivo.

→ Zero migrazione utenti: chi ha permesso `'registra_chiamata'` su `mirox-crm.netlify.app` vede la stessa card anche qua.

### Pagina pubblica `prenota.html`

Form esterno per prenotazioni dal sito/social. **NON in dashboard** (non ha auth guard). Raggiungibile solo via URL diretto e non parla direttamente con Supabase. La function `public-prenota.js` applica validazione, allowlist motivi e rate limit persistente; la RPC additiva della migration `055` impedisce il doppio booking concorrente. Gli errori sono mostrati in un riquadro accessibile, senza `alert()` nativo.

### Rischi e limiti noti

- **Permessi Call Center separati dalle ACL Mirox**: la modale "Permessi CC" in `admin-utenti.html` lista le 9 chiavi CC operative; `configurazione` resta solo nel DB legacy (le ACL Vendita/Post-Vendita/Applicazioni sono separate e gestite da `admin-permessi.html`, dopo la migration dedicata)
- **`vw_elenco_chiamate_unificate` / `vw_rilavorazione_ricontatti_unificata`**: usate dalle pagine CC, dipendono dalla colonna `chiamate.rilavorazione_stato` (esiste) e dalle viste già createSE — verificate online in Fase 1
- **`get_slot_disponibili` RPC**: usata da `prenota.html`, `prenota-interno.html`, `appuntamenti.html` (per spostamento). Confermata esistente nel DB

---

## Pannello Admin Mirox (dal 2026-06-24, shell condivisa dal 2026-07-27)

In **Configurazioni → Catalogo Vendita → Webhook Energia**, **Invia webhook di prova** usa lo stesso destinatario con `event: "test"` e conteggi zero. Il backend rilegge il ruolo admin attivo, applica lo stesso interruttore e restituisce il solo esito del POST.

Apri segnalazione dal contratto Mobile, Fisso o Customer Base è un’operazione di Verifica Contratti, ammessa con la sua sola ACL. Catalogo e interruttori Admin invariati: la pagina Segnalazioni e le relative operazioni continuano a richiedere la propria ACL, senza assegnazioni implicite agli account.

Nuova pagina admin-monitor.html/voce Monitor negozio nelle Configurazioni,
admin-only: elenco, codice associazione15min e revoca; download ZIP Windows
generato dalla build. Nessun account dispositivo in profili o assegnazione ACL.


Hub centralizzato di amministrazione, gated da `profili.ruolo='admin'`. Visibile dalla dashboard come bottone topbar "Admin" riservato agli amministratori. Tutte le pagine riusano `css/admin-shell.css` + `js/admin-shell.js`: a sinistra compare la navigazione per reparti, a destra il contenuto della pagina. `Configurazioni` è aperto di default; `KPI` contiene `Vendita - Consumer`, `Vendita - Business` e `Call Center` e si apre automaticamente nelle relative pagine. Sotto gli 860 px la sidebar diventa un drawer. La shell deve mantenere continuità con il design system esistente: logo ufficiale `assets/logo.png`, palette chiara, arancione Mirox, variabili colore condivise, radius e ombre di `css/style.css`; non introdurre marchi o simboli sostitutivi.

### Planning personale (rilascio 29/10/2026)

Presentazione chiusure, rettifica del 05/12. Quando il giorno ha `closed=true`, l’orario mostra solo `-` senza evidenziazione giallo fluo nel calendario Admin, nel personale e nei PDF di planning. Le colonne Previste e Ordinarie delle schede ore mostrano il trattino, con le eventuali ore extra ancora esposte e conteggiate. La festività continua a essere indicata nella data. Il flag e i suoi effetti su disponibilità e salvataggio sono quelli esistenti.

Orario di Matteo da dicembre 2026, rettifica del 05/12. La mattina standard è 09:00–12:00 da lunedì a sabato. All’apertura della bozza di dicembre, la fascia mattutina viene corretta dal 1° se coincide con il riferimento ricorrente precedente (09:30–12:30 feriale o 09:00–12:30 di sabato) e il giorno è privo di eccezioni registrate. Vengono preservati pomeriggi, assenze, consuntivi, note, fasce mattutine personalizzate e snapshot approvati. Lo storico senza riferimento ricorrente usa la fascia del periodo nel confronto per il giallo.

Rettifica pubblicata il 04/12/2026. La fascia ricorrente di Matteo del sabato è 09:00–12:30 (210 minuti), con pomeriggio 15:30–19:00 quando previsto. Il caricamento Admin dei soli turni legacy ordinari di novembre 2026 anticipa la prima fascia nella bozza, preservando alternanza e ogni registrazione giornaliera. La rettifica si salva o approva con le azioni ordinarie e la versione CAS del mese. Il calendario evidenzia in giallo fluo la cella del dipendente per anomalia del turno o del consuntivo, assenza, extra, chiusura, fuori negozio o dettagli condivisi. Scheda ore e relativo PDF colorano le colonne interessate. Il personale e gli export condivisi evidenziano solo variazioni del planning visibile. I nuovi turni memorizzano la base ricorrente per distinguere una modifica manuale da riposo e alternanza ordinari. [Guida](docs/PLANNING_PERSONALE.md).

Integrazione disponibilita CC richiesta04/11 (pubblicata04/11): intersezione fra slot storici e presenza contemporanea dei dipendenti planning con ID stabili `matteo`/`vincenzo`, per tutta la durata dell'appuntamento, in Europe/Rome. La regola14/11 supera la coppia: da novembre2026 il motore privato richiede soltanto Matteo (migration20261114090359, dati e trigger invariati). Solo snapshot approvato del mese: finche manca, conservare gli orari CC attuali; bozza e consuntivi non determinano disponibilita. Sottrarre assenze, riposi, chiusure e giornate `offsite` (opzione Admin Fuori negozio, default false per documenti precedenti; non inferire dalla nota/formazione). Tutte le nuove prenotazioni e rischedulazioni, anche pubbliche e outbound, seguono la regola; appuntamenti gia fissati conservati, modifiche di soli esiti/note e annullamenti ammessi. Nessuna esposizione dei documenti Personale agli operatori CC. Nuova RPC INVOKER/service-only e trigger aggiuntivo su `appuntamenti`, senza modificare RPC/policy/colonne storiche;90verifiche SQL sintetiche+133confronti replay,648test e DOM verdi; conferma esplicita tabella condivisa ricevuta04/11, migration applicata20261104220255. Push4934399 completato; CI41921986253LinuxNode22verde648test, Netlify6aebabfaaa239b34864b252aonline,8asset identici e API/slot verificati HTTP.

Aggiornamento sviluppato02/11/2026, push autorizzato04/11: dettagli giornalieri condivisi (`details`, massimo500caratteri) separati dalla nota interna. Modificabili nel dettaglio Admin, visibili nel calendario Admin, nelle Indicazioni del proprio planning pubblicato e del PDF personale; nessuna esposizione di note interne/codici/causali o dettagli altrui. Campo assente nei mesi precedenti normalizzato a stringa vuota; JSONB esistente, nessuna migration o scrittura production. Orari liberi anche fuori apertura per formazione, parser tollerante a ore senza zero iniziale, punto/colon, trattini copiati e separatori ; , / o nuova riga, salvataggio canonico HH:mm. Sovrapposizioni/inversioni/orari inesistenti restano vietati; nessuna conversione automatica in straordinari. Dettagli nel PDF con righe ad altezza misurata e continuazioni; collettivo e scheda ore conservano il perimetro precedente. Push richiesto04/11, verifiche di rilascio in docs/STATO_LAVORO.md.

PDF personale01/11/2026: giorni della settimana per esteso nella colonna Giorno e allineamento orizzontale centrato per intestazioni e contenuto di tutte e tre le colonne (Giorno/Orario/Indicazioni). Gli altri export conservano i propri layout. Sola presentazione PDF; push diretto richiesto e completato01/11, CI e deploy verificati.

Intestazione PDF personale, pubblicata01/11/2026: titolo `Planning mensile - Nome Cognome`, con nomi confermati `matteo`=Matteo Milanese e `vincenzo`=Vincenzo Di Pietro anche per mesi gia salvati con solo il nome. Gli altri dipendenti usano il nome configurato, senza inventare cognomi. Sottotitolo `Legnago | Mese Anno`, iniziale del mese maiuscola e nessuna ripetizione del dipendente. Testi personali ingranditi (titolo22pt, sottotitolo12pt, tabella10pt/intestazioni9pt); impaginazione misurata, titoli lunghi senza sovrapposizioni. Solo presentazione PDF, nessuna rinomina di account/roster o modifica DB; push richiesto e completato01/11, CI e deploy verificati.

PDF personale, aggiornamento pubblicato01/11/2026: per gli ID dipendente `matteo` e `vincenzo`, la colonna Indicazioni aggiunge `Mezza giornata` quando il turno previsto e' non vuoto, al massimo4ore e interamente nella mattina o nel pomeriggio (separazione alle14:00). Valuta le fasce previste, non la riduzione dovuta a un permesso su una giornata piena. Le assenze parziali mantengono anche la dicitura generica Assenza; assenza totale, chiusura e riposo non sono mezze giornate lavorate. Nessun cambio a conteggi, turni, PDF collettivo, scheda ore o DB; pubblicato01/11 dopo richiesta del proprietario, CI e deploy verificati.

Il nuovo reparto Personale usa `admin-planning.html`; `planning-personale.html` e' la consultazione autenticata del solo dipendente collegato. Accesso personale per proprieta' tramite collegamento esplicito account/dipendente, indipendente dal catalogo ACL Vendita/Post-Vendita; mai dedurre identita' dal nome o rinominare profili per avvicendamenti. Solo Admin gestisce dipendenti, turni, consuntivi e pubblicazione. Nuove tabelle `personale_planning_config`, `personale_planning_mesi`, `personale_planning_audit` private/service-only, RLS abilitata; API `gestisci-planning` con profilo attivo/ruolo riletti e selezione del solo snapshot pubblicato per il proprietario. Nessuna modifica schema/RLS/RPC delle tabelle condivise CC. Migration applicata production20261029210434 dopo richiesta di push, privilegi verificati; rilascio verificato online29/10. Guida `docs/PLANNING_PERSONALE.md`.

Avvio novembre2026, solo Legnago; dipendenti Matteo/Vincenzo full time40ore contrattuali, Isabella30ore contrattuali e35programmate confermate. Matteo09:30-12:30/15:30-19:30 feriali, sab09:30-12:30/15:30-19:00; Vincenzo09:00-12:00/15:30-19:30 feriali, sab09:00-12:30/15:30-19:00; Isabella lun-ven09:00-12:30/15:30-19:00. Alternanza settimanale lunedi mattina/sabato pomeriggio libero per Matteo e Vincenzo con assegnazione iniziale manuale, non ancora decisa per02/11; fasce e giorni sempre modificabili. Orari dei dipendenti e apertura negozio sono distinti; nessun riempimento automatico fino alle40ore, nessuno straordinario automatico o banca ore. Ferie/permessi/malattia per intera giornata o intervallo, codice malattia facoltativo, nessun saldo residuo. Consuntivo ordinario separato da straordinario manuale, minuti interi e intervalli senza sovrapposizioni. Festivita' segnalate, chiusure da confermare esplicitamente senza attribuire ferie.

Bozza e snapshot approvato distinti; salvataggi/pubblicazioni atomici con versione ottimistica e audit. Il dipendente continua a vedere l'ultima pubblicazione durante le revisioni. PDF collettivo/personale senza causali, codici malattia e note; scheda ore dettagliata soltanto Admin. Nessun invio automatico. Export generati su richiesta e mai conservati in directory pubbliche. Motore condiviso `js/planning-core.js` per calendario, validazione e conteggi; PDF server `netlify/functions/_lib/planning-pdf.js`. Ogni modifica dello schema settimanale si applica ai mesi creati successivamente, non riscrive lo storico. Debug29/10: caricamento mensile atomico anche nella UI (documento/mese/versione CAS), errori o annullamento conservano il mese Admin gia aperto; nella vista personale errori svuotano i dati e bloccano il PDF. Mese selezionato non caricato o alternanza non applicata bloccano azioni sui vecchi turni; dopo errore configurazione Apri mese ritenta la lettura. PDF collettivo a gruppi di massimo4dipendenti con intestazioni ad altezza misurata e contesto ripetuto nelle continuazioni. Nessun cambio DB.

### Pagine

| Pagina | Scopo |
|---|---|
| `admin.html` | Landing della shell Admin con riepilogo dei reparti Configurazioni e KPI |
| `admin-permessi.html` | Permessi per utente di 20 pagine Vendita/Post-Vendita/Applicazioni, copia da altro operatore, riepilogo modifiche e ultimi 30 audit. Solo admin, accesso completo non modificabile per gli admin |
| `admin-planning.html` | Reparto Personale: planning, schede ore, dipendenti/orari, bozza/approvazione e PDF; collegamento account esplicito |
| `admin-utenti.html` | CRUD su `profili`: cambio ruolo admin↔operatore con conferma, abilita/disabilita, modale permessi granulari CC (9 chiavi operative). Un admin non può togliersi il ruolo né disabilitarsi |
| `admin-call-center-config.html` | Configurazione CC (orari settimanali, blocchi/chiusure, parametri sistema). Spostata da `moduli/call-center/configurazione.html` (eliminata). NON dipende da `CcHeader` o dai JS del CC: usa solo `js/config.js` + `js/auth.js` + `js/mirox-ui.js` Mirox |
| `admin-vendita-config.html` | CRUD cataloghi vendita. Check `ruolo='admin'`; la navigazione verso gli altri moduli passa dalla shell condivisa |
| `admin-gare.html` | Configurazione metriche, obiettivi mensili, compensi e operatori in gara |
| `admin-kpi-vendita-consumer.html` | Reparto KPI, modulo Vendita - Consumer. Tab attive nell'ordine Mobile, Fisso, Customer Base, Luce & Gas, Allarmi, Assicurazioni. Filtri anno/negozio/operatore e tabelle KPI mensili |
| `admin-kpi-vendita-business.html` | Reparto KPI, modulo Vendita - Business. Tab Mobile, Fisso, Luce & Gas, Allarmi e Assicurazioni, limitate a `cluster_cliente='Business'` |
| `admin-kpi-call-center.html` | Reparto KPI, modulo Call Center. Filtri anno/mese/vista/operatrice, riepilogo, dettaglio giornaliero o settimanale o mensile, confronto operatrici e tassi di efficacia |

### Regole KPI Call Center

- `Chiamate fatte` somma le righe nel giorno di `data_ora` in `Europe/Rome`, mostrando separatamente `chiamate` come Consumer e `call_center_lead_outbound_chiamate` come Business outbound; `Con risposta` esclude soltanto `esito='non_risposto'`.
- `Appuntamenti fissati` usa `appuntamenti.created_at` e conta soltanto `originato_da_id IS NULL`; una riga con `originato_da_id` valorizzato è `Rischedulata`, attribuita al giorno in cui è stato effettuato lo spostamento. Presentati, non presentati, vinti, persi, da esitare e annullati usano invece il giorno previsto in `appuntamenti.data_ora`.
- `Vinti` corrisponde a `esito_finale='vinta'` e include anche `stato='annullato'` con `motivo_modifica` che inizia per `Chiuso automaticamente: cliente passato in anticipo`; queste conversioni anticipate non incrementano `Annullati`. `Persi` usa `esito_finale='persa'`, `Da esitare` richiede `presentato='si'` ed esito nullo, `Non presentati` usa `presentato='no'`, mentre `Annullati` contiene gli altri `stato='annullato'`.
- I dati sono attribuiti a `operatore_id` per le chiamate e `fissato_da_operatore_id` per gli appuntamenti. `profili.alias_di` consolida gli account storici; gli appuntamenti pubblici senza operatrice sono mostrati come `Online / non assegnato`.
- I tassi aggiuntivi sono: risposta = con risposta / chiamate; appuntamento = fissati / chiamate; appuntamento su risposte = fissati / con risposta; presenza = presentati / (presentati + non presentati); chiusura = vinti / (vinti + persi); completamento esiti = (vinti + persi) / (presentati + conversioni anticipate).

### Regole KPI Vendita - Consumer

- Il tab Mobile legge `vendita_contratti` con `categoria_snapshot='Mobile'` e `cluster_cliente='Consumer'`; per la sola tabella Acquisizioni include anche le offerte FWA Indoor Consumer salvate con `categoria_snapshot='Fisso'`. Il totale è `Tied + Untied`: Tied comprende `FWA Indoor` e tutte le offerte contenenti la parola autonoma `Tied` (incluse Call Your Country, Underground e Dati); Untied comprende le varianti `Untied`/`United`. `Sim Convergente` e `Smart Security`, oltre alle offerte non classificate, non entrano nel totale. Il modem FWA Indoor non confluisce nel Dettaglio Smartphone.
- La riga `% Tied sul totale` usa come denominatore il totale acquisizioni Tied + Untied del singolo mese; il totale anno applica la stessa formula ai valori visibili/YTD.
- Il mese deriva da `data_contratto` nel fuso `Europe/Rome`. Nell'anno corrente il totale mostrato è YTD e i mesi futuri restano vuoti.
- `Dettaglio MNP` mostra prima il totale, poi `MNP Standard` e `MNP da seguenti operatori: Iliad - Coop - Poste - Tiscali`; lo snapshot dell'opzione è la fonte del conteggio.
- `Dettaglio Smartphone` usa il flag del singolo contratto `dispositivo_associato=true`, non la capacità dell'offerta di supportare dispositivi. Nel KPI Mobile Consumer il totale è suddiviso tramite `tipo_acquisto` nelle righe `VAR` e `Finanziati`; le righe FWA Indoor aggiunte alle acquisizioni Mobile restano escluse dal dettaglio Smartphone.
- Il tab Fisso conta `categoria_snapshot='Fisso'` e `cluster_cliente='Consumer'`. Acquisizioni, dettaglio tecnologia ed esiti usano il mese di `data_contratto`; gli stati `Da completare`, `In Attivazione` e l'assenza della riga post-vendita confluiscono in `IN ATTIVAZIONE`, mentre `Attivo` e `KO` restano separati.
- La tecnologia Fisso proviene da `post_vendita_controllo_fissi.tecnologia`: `FTTH_OF`/`FTTH_FWCOP` diventano FTTH; `FWA OUT`, `FWA IN` e `FWA VOCE` restano separate nella tabella acquisizioni e confluiscono in FWA nel mix percentuale.
- `Fissi Mensili Attivati` usa esclusivamente le righe `stato='Attivo'` nel mese di `data_attivazione`, anche quando `data_contratto` appartiene a un mese o anno diverso.
- `Apri/Chiudi` richiede `vendita_contratti.apri_chiudi='Si'`, segue `data_attivazione`, separa FTTH e tutte le FWA e calcola la percentuale sul totale dei Fissi attivati nel mese.
- `% Tecnologia` calcola FTTH/FTTC/FWA sulle acquisizioni con tecnologia valorizzata, così le tre righe sommano al 100%. Le pratiche senza tecnologia sono dichiarate in una nota e restano nel totale acquisizioni.
- Il tab Customer Base è presente soltanto nel KPI Consumer, tra Fisso e Luce & Gas, e legge `categoria_snapshot='Customer Base'` nel mese di `data_contratto`. `Telefono incluso` richiede `dispositivo_associato=true`, separa `tipo_acquisto='Finanziamento'` e `'VAR'` e mostra la loro somma; i contratti senza dispositivo o tipo acquisto valido non entrano nella tabella. `Cambi piano` conta soltanto `Cambio Piano - TIED` e `Cambio Piano - UNTIED`, con totale. `Caring` separa `CB Caring - FISSO` e `CB Caring - MOBILE` senza aggiungere un totale.
- Luce & Gas conta i contratti `categoria_snapshot='Energia'`: acquisiti e righe con `post_vendita_controllo_lg.stato='Attivato'` restano entrambi nel mese di `data_contratto`.
- Allarmi mostra totale pezzi, `modalita_pagamento='Anticipo'` e `modalita_pagamento='Finanziamento'`; lo stato post-vendita `OK` vale come attivato e resta attribuito al mese originale di `data_contratto`, indipendentemente da quando lo stato è stato aggiornato.
- Assicurazioni mostra pezzi e somma mensile di `vendita_contratti.punteggio_gara_totale`, lo stesso campo canonico usato dalla dashboard gare.
- Le pagine Consumer e Business condividono endpoint e JavaScript: il body dichiara `data-kpi-cluster`, il client invia `cluster` e il backend accetta esclusivamente `Consumer` o `Business`. Nessuna aggregazione può mescolare i due cluster; i contratti Customer Base vengono caricati soltanto per `cluster='Consumer'`.
- Il filtro punto vendita accetta `all`, `9001415852` (Legnago) e `9000822241` (Cerea), con default `all`.
- Il filtro operatore è globale per tutte le categorie e offre `Tutti` oppure un singolo profilo canonico; al cambio aggiorna immediatamente ogni tabella senza richiamare l'endpoint. Gli account storici confluiscono nel profilo canonico seguendo `profili.alias_di`; una riga senza operatore resta selezionabile come `Operatore non assegnato`. Se l'operatore scelto non ha dati in una categoria, tutte le metriche di quella categoria valgono zero.
- La pagina evita card riepilogative duplicate: i totali restano nella prima colonna delle tabelle e le sezioni sono separate da spazio bianco, mantenendo il layout più compatto e leggibile.

### Guard pattern (riusato in tutte le pagine admin*)

```js
const profilo = await Auth.richiediAuth();
if (!profilo) return;
if (profilo.ruolo !== 'admin') {
  await MiroxUI.alert('Accesso riservato agli amministratori.');
  window.location.href = 'dashboard.html';
  return;
}
```

### Attivazione bottone Admin in dashboard

Il filtro condiviso mostra `#btnAdmin` soltanto agli amministratori attivi. Riconosce i percorsi con e senza `.html` pubblicati da Netlify, sia nei menu sia all'apertura diretta. In Applicazioni, Il mio planning è visibile agli admin e ai dipendenti collegati, verificati dall'azione `access` di `gestisci-planning`.

### Rimozione bottone Admin in upload

Il bottone "Admin" dentro `moduli/upload-contratti-vendita.html` è stato **rimosso** (sia HTML sia handler JS). L'accesso al pannello Admin avviene esclusivamente dalla topbar della dashboard (bottone `#btnAdmin`, attivo solo se `ruolo='admin'`). La vecchia password client-side `'1234'` non esiste più.

### Note operative

La query utenti del nuovo editor usa `profili.username`: la tabella condivisa non contiene una colonna `email`; non aggiungerla per adattare il client.

- **Permessi pagine Vendita/Post-Vendita/Applicazioni (rilascio 27/10/2026)**: catalogo canonico `js/mirox-permissions-core.js`, condiviso browser/CommonJS. Le ACL sono separate da `profili.pagine_accessibili` (solo CC): `mirox_permessi_utente`, `mirox_permessi_audit` e `mirox_pagine`. Nessuna modifica schema/RLS/RPC delle tabelle CC condivise. Gli admin attivi hanno accesso completo; gli operatori richiedono un booleano true esplicito. Seed iniziale solo utenti esistenti, nuovi utenti/pagine senza abilitazione negati. Salvataggio solo backend admin tramite nuova RPC service-only, con versione ottimistica e audit atomico. Permessi per pagina, non per campo: le letture condivise necessarie a Storico Cliente/Dashboard/Verifica restano ammesse se uno di quei moduli e' abilitato; le scritture richiedono il modulo operativo. Revoche rilette per ogni operazione backend protetta e nelle RLS, frontend aggiornato al ritorno alla scheda e ogni 60s visibili. Nessun polling su schede nascoste. Le nuove policy sono restrittive/additive su tabelle vendita e bucket pertinenti; non rimuovere le policy esistenti. Le viste pubbliche vendita/storico usano SECURITY INVOKER con gate del modulo. Lo storico conserva le UNION CC tramite `mirox_private.storico_cliente_dati`, vista proprietaria privata con gate sull'identita corrente; non cambiare le RLS condivise per ampliare le letture CC. UI e gestione centralizzate in `admin-permessi.html`.
- La creazione di un nuovo utente richiede ancora due step manuali (Supabase Authentication → add user con email/password, poi qui si gli assegna ruolo/permessi). Una function `admin-create-user` con service_role potrebbe automatizzare in futuro
- I permessi Vendita/Post-Vendita/Applicazioni si gestiscono in `admin-permessi.html`; `PAGINE_LABELS` e `profili.pagine_accessibili` rimangono esclusivamente CC. Migration applicata e verificata il27/10 (versione live20261027224328); rilascio autorizzato dal proprietario.

---

## KONA AI Guardian (prima versione, dal 2026-08-10)

Il reporter globale `js/mirox-error-reporter.js` e tutte le email automatiche per errori tecnici sono stati rimossi. Non reintrodurli. Restano operativi `mirox-send-email`, `MiroxMailer`, i template email di processo e i popup locali; il wizard Upload Contratti continua a mostrare l'orario dell'errore e i messaggi OCR strutturati, ma non spedisce email tecniche.

### Pubblicazione finale da Telegram (05/10/2026)

La pubblicazione finale si approva da Telegram: dopo i test, `Approva pubblicazione`
mostra PR, riepilogo e commit verificato; `Pubblica in produzione` oppure `OK pubblica`
in risposta a quel messaggio autorizzano il merge. La conferma dura un'ora e vale
per una sola versione. Il workflow attendibile su `main` verifica nuovamente test,
proprietario, commit della patch e base production; esegue il merge e attende che
`mirox-crm.it` esponga il relativo commit, quindi verifica la salute Guardian.
Solo allora chiude la richiesta. Esiti Telegram in outbox persistente; se GitHub
è aggiornato ma il deploy non è confermato, la richiesta resta aperta e viene
segnalato esplicitamente. Workflow/configurazioni, dipendenze e SQL richiedono
revisione manuale; nessuna modifica a segreti, schema o protezioni GitHub.

Il contratto immutabile vive in `kona_ai_approvazioni.risultato.release_contract`;
la conferma condizionale impedisce doppi clic, e l'ID esecuzione coincide con l'ID
approvazione. Il worker HMAC ricontrolla l'autorizzazione immediatamente prima del
merge. Test branch con integrazione della base main corrente, senza deploy di test.
Implementazione: `_lib/guardian-release.js` e `.github/codex/guardian-publish.js`.
Guida: `docs/GUARDIAN_PUBBLICAZIONE_TELEGRAM.md`. Nessuna migration necessaria.

Nota Netlify 05/10/2026: `build_settings.skip_prs=true` sul site `mirox-crm`,
verificato via API. Disabilita le anteprime automatiche delle PR; `main` rimane
branch production e `stop_builds=false`. L'anteprima PR12 era fallita (deploy
6ac3c9260afe830008c35dcd) mentre production73a8c0d risultava ready.
Il check rosso storico dell'anteprima non indica un guasto production e non va
aggirato esponendo Supabase production alle branch. Nessun secret o codice modificato.

### Conversazione proprietario e affidabilita' (05/10/2026, produzione autorizzata)

La chat privata Telegram del proprietario e' libera anche senza richiesta attiva
e per richieste archiviate: nessuno stato impedisce una spiegazione. Il testo
non esegue operazioni; pulsanti e audit restano necessari per patch, test,
archiviazione e rilascio. Il contesto include esiti tecnici recenti e riferimenti
espliciti KG o risposte a notifiche. La sessione server-only conserva gli ultimi
30 messaggi in `conversazione`; nessuna conversazione generale crea un ticket.
Una singola analisi automatica per segnale/release evita retry perpetui: dopo
un errore si conserva la segnalazione, con ripetizione manuale disponibile.
Un errore di chiave/modello/quota sospende i dispatch automatici fino a una
successiva analisi manuale riuscita; il cron conserva comunque i nuovi segnali.
Preflight OpenAI e callback usano codici diagnostici chiusi, senza segreti o log
grezzi. Le scansioni preventive devono consegnare anche i fallimenti via outbox.
Il workflow fallisce dopo la consegna di un esito tecnico negativo; codice e
prompt del control plane si conservano prima del checkout del commit analizzato.

Verifica runtime Guardian: workflow manuale `guardian-healthcheck.yml` su main,
Environment production, action `health` del worker protetta da HMAC. Controlla
Responses con testo sintetico senza dati CRM, identita' bot/webhook via GET e
accessibilita' memoria DB. Non invia messaggi Telegram, non modifica dati o
configurazioni e restituisce soltanto esiti/codici chiusi; nessuna chiave o log.

### Flusso e autorizzazioni

1. Qualunque utente autenticato apre `moduli/segnala-problema.html`, sceglie `Segnala un problema` oppure `Proponi una miglioria` e conversa con Guardian tramite `guardian-incidents`.
2. Guardian fa una domanda breve alla volta usando un percorso dedicato: per i problemi raccoglie atteso/reale/errore/riproducibilita'; per le migliorie raccoglie funzionamento attuale, obiettivo, utenti, beneficio ed esempi. Dopo la descrizione iniziale puo' porre al massimo due chiarimenti; raggiunto il limite registra comunque la richiesta e rimanda i dubbi alla conversazione Telegram con l'amministratore. Quando completa imposta la richiesta a `ricevuto`, assegna un codice unico `KG-000001`, conferma all'operatore l'invio all'`amministratore` senza mostrare il nome di Mirko e notifica Telegram indicando il tipo.
3. Gli operatori possono soltanto creare e completare le proprie richieste. Non possono vedere richieste altrui, approvare analisi, cambiare priorita' o avviare azioni.
4. `guardian-telegram-webhook` accetta esclusivamente il secret token configurato e `TELEGRAM_GUARDIAN_OWNER_CHAT_ID`. Mirko puo' usare testo o vocali gia' conclusi; niente conversazione audio live.
5. Il cron Observer raccoglie eccezioni frontend, errori HTTP 5xx, errori Functions/provider, fallimenti cron/CI e segnali di performance soltanto dopo sanitizzazione server-side. Deduplica per fingerprint e apre un incidente automatico `monitoraggio` solo al superamento delle soglie; un singolo evento non genera rumore Telegram. In particolare un `network_error` senza stato HTTP, anche durante login/upload/finalizzazione, resta `bassa` con una sola occorrenza: viene aperto dopo almeno tre occorrenze oppure due operatori coinvolti. I nomi interni (`network_error`, `Failed to fetch`, stack) non sono usati come spiegazione principale nel messaggio al proprietario.
6. Per gli incidenti automatici il workflow `guardian-observer-analysis.yml` analizza in sola lettura il commit correlato, produce JSON validato e restituisce fatti, causa probabile, proposta, verifiche e criteri di accettazione. L'output è trattato come diagnosi, non come autorizzazione a modificare il codice.
7. Analisi Guardian, analisi Codex read-only, patch, test della branch, proposta di rilascio e archiviazione hanno pulsanti separati e audit. Il tipo DB storico `test_staging` identifica ora i test del repository sulla branch della modifica; non richiede un secondo ambiente.
8. Il worker usa analisi read-only di `main` o del commit correlato; prepara patch su branch `codex/kg-*` a partire da `main`, esegue test locali e propone una PR draft verso `main`. Tutti i dispatch usano `target_environment=production`, Environment `guardian-production` e URL/HMAC production. Le patch richiedono una seconda approvazione finale Telegram legata al commit verificato; solo il workflow di rilascio su main può effettuare il merge dopo tale conferma. Il proprietario puo' autorizzare direttamente rilascio e collaudo in produzione; per questa revisione lo ha fatto il 05/10/2026.
9. Workflow e `.github/codex/` risiedono su `main` per ricevere `workflow_dispatch`. I job patch installano npm prima di Codex e distinguono `MODIFICA_PREPARATA`, `GIA_PRESENTE`, `RICHIEDE_INFORMAZIONI`, `BLOCCATA`. Il validatore esclude i file del runner e blocca SQL, permessi e deploy; consente `database/README.md`. Observer read-only non fa push. Test della branch e disponibilita' del sito ufficiale sono verifiche distinte: il sito raggiungibile non dimostra che la patch sia distribuita.

### Database e retention

La migration additiva `065_kona_ai_guardian.sql` crea quattro tabelle server-only, senza modificare le tabelle condivise col Call Center. La successiva `066_kona_ai_tipologia_richiesta.sql` aggiunge soltanto il tipo problema/miglioria, l'indice di consultazione e l'unicita' dell'approvazione attiva `prepara_fix`. La migration `067_kona_ai_codex_esecuzioni.sql` aggiunge il registro server-only delle esecuzioni usato dal worker isolato, senza concedere accesso al repository al browser:

- `kona_ai_incidenti`: tipo richiesta, stato, priorita', origine, reporter, contesto minimo e riepiloghi;
- `kona_ai_messaggi`: conversazione CRM/Telegram/Guardian/Codex;
- `kona_ai_approvazioni`: proposta, decisione ed esito delle azioni sensibili;
- `kona_ai_telegram_sessioni`: incidente attivo, dedupe degli update e memoria generale degli ultimi 30 messaggi proprietario/Guardian nella colonna `conversazione` (migration timestamp applicata il 05/10/2026).
- `kona_ai_esecuzioni`: contratto operativo e audit del worker Codex, con idempotenza delle esecuzioni attive.
- `kona_ai_eventi_tecnici`, `kona_ai_segnali`, `kona_ai_notifiche`, `kona_ai_observer_checkpoint`: telemetria ripulita, aggregati, coda Telegram e checkpoint dell'Observer (migration `068`).

`anon` e `authenticated` non hanno grant diretti. Gli eventi tecnici della `068` scadono dopo 30 giorni; i gruppi e le notifiche restano server-only per l'audit operativo. I dettagli tecnici degli incidenti hanno `dettagli_tecnici_scadono_at = now()+90 giorni`; riepilogo e audit restano permanenti. `cron-pulizia-operativa` elimina gli eventi tecnici oltre `expires_at` nella stessa fase di retention. Le migration `067` e `068` sono applicate e verificate sul production dal 2026-08-11.

### Ambiente operativo autorizzato il 05/10/2026

Il proprietario conferma eliminato l'ambiente Guardian precedente e richiede
modifiche e collaudo direttamente sul CRM ufficiale. Questa istruzione sostituisce
il precedente requisito di un ambiente separato. Dettagli nel report Guardian.

Correzioni distribuite dei segnali Guardian settembre: Ticket usa listener su dati
per aprire Lavorata anche con nomi contenenti apostrofi; Comodato elimina il
controllo Apps Script dismesso; Apri/Chiudi azzera l'anteprima SIM tramite il
renderer corrente quando la scelta torna a No.

### Ambiente e segreti

Guardian e' attivo su `mirox-crm.it`, Supabase `lbgwamhjkjjfwgusafbi`, bot `@MiroxAiGuardianBot`. OpenAI/Telegram e profilo Mirko production sono configurati sul sito ufficiale.

Env vars: `OPENAI_API_KEY`, `OPENAI_GUARDIAN_MODEL`, `OPENAI_TRANSCRIBE_MODEL`, `TELEGRAM_GUARDIAN_BOT_TOKEN`, `TELEGRAM_GUARDIAN_OWNER_CHAT_ID`, `TELEGRAM_GUARDIAN_WEBHOOK_SECRET`, `KONA_AI_OWNER_PROFILE_ID`, `GUARDIAN_OBSERVER_ENABLED`, `GUARDIAN_OBSERVER_DAILY_BUDGET`, `GUARDIAN_OBSERVER_MODEL`, `GUARDIAN_OBSERVER_REF`, `GUARDIAN_OBSERVER_WEEKLY_SCAN`, `GUARDIAN_TELEMETRY_HASH_SECRET`. Mai esporle nel frontend o committarle. Setup completo: `docs/KONA_AI_GUARDIAN_SETUP.md`.

---
## MIROX AI - Target (attivo production 05/10/2026)

Bot Telegram dedicato al solo proprietario, separato da Guardian. Tre report alle
19:45 Europe/Rome, lun-sab escluse festivita' nazionali e Pasquetta, con recupero
entro la stessa sera e aggiornamento manuale anche nei giorni esclusi.
Day by Day: data contratto e righe configurate della pagina, solo Legnago,
reinserimenti esclusi, pezzi per operatore e categorie a zero omesse. Il totale
e' quello delle righe Day by Day (un contratto puo' contribuire a piu' righe).
Mensile: Standard + sola Extra Gara P.IVA, stessi filtri post-vendita, punteggi,
calendario, Andamento ed Eccedenza della pagina; obiettivo assente dichiarato.
CC: Consumer + Business outbound, ogni tentativo conta, non_risposto distinto
dagli altri esiti, nuovi fissati per created_at e spostamenti separati.
Convenzione: il motore puro `js/dashboard-report-core.js` e' condiviso tra pagina
e server; intervalli data contratto UTC come nella pagina, eventi CC Europe/Rome.
Dialogo Responses API con memoria dedicata e strumenti di sola lettura per
riepiloghi giornalieri/mensili e confronti; dati cliente, documenti e segreti
esclusi. Non eredita workflow o poteri operativi Guardian.
Chiave `OPENAI_TARGET_API_KEY` dedicata a dialogo e vocali, senza fallback Guardian;
modelli indipendenti `OPENAI_TARGET_MODEL` e `OPENAI_TARGET_TRANSCRIBE_MODEL`
(default `gpt-5.6-luna` e `gpt-transcribe`).
Webhook: secret Telegram e allowlist proprietario/chat privata; worker background
interno HMAC; cron ogni 5 minuti. Coda e memoria in nuove tabelle server-only,
nessuna modifica alle tabelle CC condivise. Claim condizionale, consegna ordinata
con checkpoint per messaggio; esito Telegram ambiguo sospeso per evitare duplicati.
Abilitazione esplicita `TARGET_ENABLED=true` solo in production; token/chat/secret
Target dedicati. Attivato il 05/10/2026: webhook e HMAC verificati, cron serale
con tre consegne e dialogo reale riusciti. Variabili modello facoltative vuote:
i nomi dei modelli sono pubblici e non vanno salvati come Secret, altrimenti lo
scanner Netlify blocca correttamente il deploy. Il piano attuale limita i Secret
a Builds/Functions/Runtime in Production; altri contesti vuoti.
Convenzione grafica Target: vendite in testo spaziato; CC e mensile in immagini
PNG generate da SVG locali tramite `@resvg/resvg-js@2.6.2`, senza servizi immagini AI.
Font Lato OFL inclusi in `netlify/functions/_assets/target/`, non nella build pubblica.
Snapshot SVG + testo alternativo nella coda; rasterizzazione prima del checkpoint
di invio, memoria AI alimentata dal solo testo. I messaggi stringa gia' accodati
restano compatibili; nessuna nuova migration o variazione ai conteggi.
Helper `_lib/target-report-images.js`; moduli nativi resvg esterni a esbuild e
font inclusi nel solo worker, con resolver sorgente/bundle/runtime. Foto fuori
dai limiti Telegram inviate in un unico documento PNG, senza troncare dati.
Richieste report in linguaggio libero: alias diretti per le formulazioni comuni,
strumento AI `invia_report` per altre frasi, validato su data e tipo. Il tool
restituisce un intento; la coda usa lo stesso formatter testo/PNG del cron,
non una sintesi AI. Analisi/confronti restano con `leggi_report` e risposta libera.
Setup e limiti: `docs/MIROX_AI_TARGET.md`.

## Sistema consensi privacy GDPR (dal 2026-06-26)

Mirox archivia nel CRM di proprietà/gestione Kona Tech dati e documenti consegnati per la specifica pratica. Prima dell'invio il wizard registra la presa visione dell'informativa ex artt. 13-14 GDPR e, separatamente, l'eventuale consenso facoltativo ai ricontatti promozionali. I contatti di servizio sulla pratica specifica possono avvenire tramite chiamata, WhatsApp o email e non dipendono dal flag marketing. Il modulo non disciplina il contratto WindTre/altro fornitore né sostituisce la relativa informativa.

### Componenti

| Layer | Componente | Cosa fa |
|---|---|---|
| DB | `vendita_consensi_privacy` | Tabella consensi (migration 034) |
| Storage | `consensi-privacy` (privato) | PDF informativa/dichiarazione OTP o scansione cartacea |
| Functions | `garantisci-anagrafica` | Upsert anagrafica prima del consenso |
| Functions | `check-consenso-privacy` | Dedupe 24 mesi limitato alle due versioni correnti cartacea/digitale |
| Functions | `richiedi-otp-privacy` | Genera OTP, invia SMS via Smshosting |
| Functions | `verifica-otp-privacy` | Verifica OTP, genera PDF con evidenze della dichiarazione e salva |
| Functions | `genera-pdf-consenso-cartaceo` | Modulo A4 monocromatico di una pagina per il fallback cartaceo |
| Functions | `upload-consenso-cartaceo` | Upload scansione modulo firmato a mano |
| Helper | `_lib/pdf-consenso.js` | Generazione PDF con `pdfkit` |
| Helper | `_lib/privacy-config.js` | Versioni correnti separate per cartaceo e digitale |
| Helper | `_lib/smshosting.js` | Wrapper REST Smshosting + normalizzazione numeri |
| Frontend | `upload-contratti-vendita.html` | Modale OTP/cartaceo dentro `ensureConsensoPrivacy()` |

### Flusso OTP via SMS

1. Operatore inserisce dati cliente nel wizard. Al click "Invia pratica" il wizard chiama `garantisci-anagrafica` → `anagrafica_id`.
2. `check-consenso-privacy` ritorna `valido=false` se il cliente è nuovo, la dichiarazione è scaduta/revocata oppure appartiene a una versione precedente dell'informativa.
3. Modale scelta → operatore seleziona la dichiarazione elettronica via OTP SMS.
4. Modale OTP mostra dati cliente, cellulare pre-compilato (con bottone "Modifica numero") e due radio ACCONSENTO/NON ACCONSENTO. "Invia SMS" resta disabilitato finché non viene espressa una scelta.
5. Operatore seleziona una delle due opzioni e clicca "Invia SMS" → `richiedi-otp-privacy` valida il booleano, genera OTP 6 cifre, hash SHA256+salt random, salva record `pending` con `otp_scade_at = now() + 10 min`, invia SMS via Smshosting al cellulare. Se operatore ha modificato il numero, popup "Aggiorno anche anagrafica?" → conferma sì → secondo POST `garantisci-anagrafica` con nuovo cellulare.
6. Cliente legge l'OTP dall'SMS, lo dice all'operatore. Operatore digita codice → "Verifica OTP".
7. `verifica-otp-privacy`: re-hash OTP, confronto. Se OK → genera PDF informativa con metadata firma trascritti, upload bucket `consensi-privacy`, segna `stato='confermato'` + `valido_fino_al = now()+24 mesi` + `informativa_hash` (SHA256 del PDF).
8. Modale si chiude, wizard procede al submit pratica con `payload.pratica.consenso_id` valorizzato.

### Flusso cartaceo (fallback)

1-3. Identici (fino alla modale scelta).
4. Operatore clicca "Modulo cartaceo".
5. Modale cartaceo mostra dati cliente, procedura, bottone "Scarica modulo PDF" disabilitato e due radio ACCONSENTO/NON ACCONSENTO.
6. L'operatore seleziona una scelta; il download si abilita e `genera-pdf-consenso-cartaceo` ritorna il modulo v6 di una pagina A4, corpo 10 pt, con quella scelta già marcata e riga firma separata dal testo. Dopo il download le radio vengono bloccate per mantenere coerenti PDF e dato archiviato.
7. Operatore stampa, raccoglie la firma e scansiona il foglio.
8. Operatore carica il PDF e conferma. Senza download, scansione e scelta esplicita il submit resta disabilitato.
9. `upload-consenso-cartaceo` valida `consenso_marketing=true|false`, salva il PDF in `consensi-privacy`, calcola SHA256 e inserisce il record `modalita='cartaceo'`, `stato='confermato'`, `valido_fino_al = now()+24 mesi`.

### Inquadramento legale implementato

- **OTP via SMS**: il PDF digitale v6 `_dig` mostra entrambe le opzioni marketing con una sola scelta marcata, la ripete nel riquadro probatorio e descrive il flusso effettivo: codice OTP di 6 cifre via SMS e memorizzazione di invio/conferma, ID SMS, esito/tentativi, IP, user agent e hash SHA256 del documento. Non contiene riferimenti a firma cartacea o scansione.
- **Cartaceo**: conserva la scansione del documento sottoscritto e il relativo hash SHA256. Il valore probatorio concreto dipende dal processo e dalle circostanze.
- **Testi v6 CRM**: cartaceo `v6_2026_07_26` e digitale `v6_2026_07_26_dig` riportano il Titolare come `KONA TECH SRL`, limitano il perimetro ai trattamenti della società nel CRM Mirox e mantengono equivalenti finalità, basi giuridiche, conservazione e consenso marketing.
- **Nessuna estensione retroattiva**: le informative v1/v2/v3/v4/v5 restano archiviate come evidenza; `check-consenso-privacy` e il backend accettano soltanto le due versioni v6 correnti.
- **Validazione necessaria**: prima di considerare il testo un parere legale definitivo, un consulente privacy deve confermare titolare/ruoli, DPO se designato, tempi di conservazione, contratti con responsabili/sub-responsabili, trasferimenti e canali effettivi di revoca.

### Smshosting (provider SMS)

Account aziendale Kona Tech. Endpoint `https://api.smshosting.it/rest/api/sms/send`, auth HTTP Basic (`SMSHOSTING_API_KEY` + `SMSHOSTING_API_SECRET`), mittente alfanumerico (`SMSHOSTING_SENDER`, default `MIROX`, max 11 caratteri). **Modalità simulazione** via `SMSHOSTING_SIMULATE=true`: non invia davvero, logga il testo, ritorna id fittizio (per test dev senza spendere credito). Vedi `docs/SMSHOSTING_SETUP.md` per il setup account.

Il costo SMS va stimato sui volumi reali di clienti unici e sul listino Smshosting corrente; il passaggio da 48 a 24 mesi può aumentare i rinnovi e rende obsoleta la precedente stima fissa.

### Cosa NON è incluso

- **Revoca del consenso**: la tabella ha le colonne `revocato_at`, `revocato_motivo`, `revocato_da` ma non c'è ancora UI admin per gestirla. Per ora va fatta a mano via SQL.
- **Cleanup pending**: gestito ogni giorno da `cron-pulizia-operativa`, che marca `scaduto` gli OTP pending oltre `otp_scade_at`.
- **Cron pre-scadenza consensi**: dopo 24 mesi il consenso non è più valido e il cliente deve rifirmare. Non c'è notifica automatica al cliente di pre-scadenza (eventuale futuro modulo).
- **Revisione legale**: le versioni correnti sono `v6_2026_07_26` e `v6_2026_07_26_dig`; resta necessaria la validazione professionale descritta in `docs/PRIVACY_LEGAL_REVIEW_2026-07-26.md`.

---

## Convenzioni (rispettare per coerenza)

- **Path**: pagine in `/moduli/` → JS/CSS/link con `../` (es. `../js/config.js`, `../dashboard.html`). Pagine in `/moduli/call-center/` → JS/CSS/link Mirox con `../../` (es. `../../index.html`). I JS interni del CC (`/moduli/call-center/js/`) sono path-relativi alla pagina e funzionano out-of-the-box
- **Auth guard**: ogni pagina chiama `Auth.richiediAuth()` (gestisce redirect a `../index.html` o `index.html` in base al pathname). Le pagine CC continuano a usare il proprio `Auth` (in `moduli/call-center/js/auth.js`) — è un'entità separata da `js/auth.js` di Mirox, ma fa la stessa cosa
- **Eventi su dati dinamici**: non inserire nomi o dati DB in stringhe `onclick`/handler inline, nemmeno dopo `escapeHtml`; usare attributi `data-*` con escape HTML e listener che passano i valori come dati. Ticket applica questo pattern al bottone `Lavorata`, inclusi nomi con apostrofi.
- **Modali**: usare `window.MiroxUI.{alert,confirm,prompt,toast,loading,allegati}`. **MAI** `alert()` / `confirm()` nativo del browser
- **Azioni sensibili per ruolo**: **MAI** password operative hardcoded nel frontend. Rimborso manuale ed esiti manuali protetti restano admin-only tramite Netlify Function con `requireAuth(..., {adminOnly:true})`. Nel riepilogo Apri/Chiudi, invece, ogni account autenticato attivo può portare una pratica da `IN CORSO` a `KO`: il bottone è disponibile sia nella riga sia nel dettaglio e chiama `mark_apri_chiudi_ko`; le scritture dirette browser restano bloccate dalla migration `056`.
- **Anagrafica**: SEMPRE via `AnagraficaHelper.cerca` / `cercaOcrea` (RPC `cerca_o_crea_anagrafica`) per evitare doppioni
- **Upload PDF**: SEMPRE via Netlify function. Per i moduli operativi usare `MiroxStorageUpload.upload(...)`; per i documenti vendita usare `uploadVenditaDocumento(...)`. MAI `db.storage.from(...).upload()` dal client — la service_role non deve mai uscire dal server
- **Preventivi Protecta**: il record `vendita_simulatore_protecta` va inserito solo dopo un upload PDF riuscito con `storage_path` non vuoto; un errore o una risposta incompleta deve interrompere il salvataggio, mai produrre un record con `preventivo_pdf_url` nullo. Il simulatore gestisce separatamente lo sconto sull'anticipo e sulla rata mensile, mostra originale barrato e valore applicato anche nel PDF e, con finanziamento, confronta le rate attraverso la tabella finanziaria; se la fascia non cambia, la UI deve dichiarare esplicitamente che la rata resta invariata. Il `Totale sconto` è un campo manuale opzionale e indipendente dai calcoli, salvato nel JSONB del preventivo e mostrato in grande nella parte finale del riepilogo/PDF. La `Scadenza preventivo` è un testo manuale opzionale, salvato nello stesso JSONB e mostrato tra canone totale mensile e rimborso detrazione fiscale con dimensione maggiore.
- **Anteprima PDF upload**: nei moduli Upload Contratti, Switch SIM, Apri/Chiudi, Verifica Contratti, Segnalazioni e Dispositivo Comodato ogni PDF selezionato o trascinato deve passare da `MiroxUpload` prima di essere mantenuto nell'input. Bottone rosso `X` = rimuovi, bottone verde `Conferma` = il file resta selezionato. Per drop-zone custom usare `MiroxUpload.previewPdfFiles()` o `MiroxUpload.confirmFilesForInput()` invece di assegnare il file direttamente.
- **Lettura allegati da bucket privati**: SEMPRE via `MiroxStorage.openAttachment(bucket, path)`, `MiroxStorage.signedUrl(...)` o, per i bucket server-only, tramite la Function proprietaria (`gestisci-disdette` per `disdette-files`, `gestisci-subentri` per `subentri-files`). **MAI** `getPublicUrl()` per i bucket privati (vedi sezione "Storage buckets"). Eccezione: `moduli-template` resta pubblico e accetta `getPublicUrl()`
- **Chiamate a Netlify functions dal client**: SEMPRE via `MiroxApi.fetch(url, opts)` — inietta `Authorization: Bearer <jwt>` dalla sessione Supabase. MAI `fetch()` diretto, altrimenti la function ritorna 401. Per FormData, NON settare `Content-Type` manualmente (il browser inserisce il boundary)
- **Auth in nuove Netlify functions**: usare `const { requireAuth } = require('./_lib/require-auth')` e all'inizio dell'handler `const auth = await requireAuth(event); if (!auth.ok) return response(auth.status, { success: false, error: auth.error });`. Per endpoint solo admin: `requireAuth(event, { adminOnly: true })`. CORS `Access-Control-Allow-Headers` deve includere `Authorization`
- **Identità server-side**: campi audit/ownership come `operatore_id`, `uploaded_by`, `created_by` non devono essere accettati come fonte di verità dal payload client; derivarli da `auth.profilo`/`auth.user` e validare le relazioni tra gli UUID ricevuti.
- **Email**: via `MiroxMailer.send({to, template, vars})` → endpoint `mirox-send-email`. Mai SMTP diretto dal client.
- **Segnalazioni tecniche**: non inviare email automatiche e non agganciare handler globali. Gli operatori usano `moduli/segnala-problema.html`; nuove fonti automatiche future devono creare/deduplicare incidenti Guardian lato server e notificare Mirko solo quando esiste un evento utile. I popup locali restano responsabili del feedback immediato all'utente.
- **Nomi cartelle Storage**: via `MiroxFolder.build()` lato client o pattern equivalente nelle Netlify functions (`sanitizeSegment`)
- **Timestamp**: `timestamptz` salvati in UTC, mostrati in `Europe/Rome` lato UI (vedi pattern `formatCrmDateTime` nei moduli)
- **Nessun bundler**: import solo come `<script src=...>`, niente `import` / `require` lato browser
- **HTML dinamico / XSS**: ogni dato proveniente da DB, Storage o input inserito in template HTML deve passare da `MiroxSafe.escapeHtml`; URL da `safeUrl`, colori da `safeCssColor`, ID inline da `isUuid`/`isRecordId`. Preferire `textContent`, `replaceChildren` e listener a `innerHTML`/handler inline. Markup statico fidato può restare in template.
- **CDN e header**: librerie CDN sempre con versione esatta, `integrity` SHA384 e `crossorigin="anonymous"`. HSTS e header comuni in `netlify.toml`; CSP e Permissions-Policy completa per pagina generate in `dist/_headers`. Non dichiarare Permissions-Policy nel TOML globale: sovrascrive quella generata e perde la direttiva camera. Camera=(self) solo scanner, camera=() altre pagine HTML, microfono/geolocalizzazione/payment/usb/browsing-topics negati in entrambe. `'unsafe-inline'` è una compatibilità temporanea col frontend legacy e non va ampliata.
- **Test**: prima di considerare concluso un task eseguire `npm test`. La suite `node:test` in `/tests` copre regressioni prioritarie, sintassi di tutti i JS/script HTML inline e link locali statici.
- **Sync con GitHub**: SOLO via `git push` dalla cartella locale (SSH già configurato per `mirkopiasenti`). **Mai upload via interfaccia web** GitHub — causerebbe drift fra locale e remoto. Repo: `git@github.com:mirkopiasenti/mirox-crm.git` (rinominato da `konahub-vendita-test` il 2026-07-02; remote locale aggiornato, redirect GitHub ancora attivo per sicurezza). Netlify site collegato: `mirox-crm` con custom domain `mirox-crm.it`
- **Accesso Supabase autonomo (AI)**: il progetto `lbgwamhjkjjfwgusafbi` è già linkato. Usare la CLI portable `./.bin/supabase-go` (gitignored); se la sessione locale manca, completare il login ufficiale con `./.bin/supabase-go login` senza assumere un percorso fisso per il token. Per introspezione/SQL remoto: `./.bin/supabase-go db query --linked "SELECT ..."` (Management API, non richiede la password DB). Prima di migration, DDL o altre scritture seguire le regole di conferma del progetto.

---

## Note operative consapevoli (non "correggere" senza chiedere)

- **Bozze Subentri**: non compaiono nello storico e sono accessibili soltanto al creatore tramite Function; i retry nello stesso form conservano la bozza e gli allegati. Cambiare dati dopo un errore crea una nuova bozza, senza cancellare quella precedente. Nessuna pulizia automatica o ripresa dopo chiusura della scheda è implementata; non introdurre cancellazioni automatiche senza definire prima la conservazione.
- **Edge Functions Supabase**: non in uso, non aggiungerne senza discutere prima
- **Guardian production**: unico ambiente operativo autorizzato dal proprietario il 05/10/2026. Patch su branch di lavoro, test repository e PR verso `main`; il deploy production segue l'autorizzazione del proprietario. Nessun ripristino di ambienti separati.
- **Cluster `Turista`**: accettato solo da `crea-vendita-pratica-carrello.js`. È voluto.
- **File SQL in `/database/`**: parziali, NON riflettono lo stato attuale del DB (vedi `database/README.md`)
- **Modulo `simulatore_protecta.html`**: ~960 KB, molto pesante perché contiene asset embedded. Modificare con cautela.
- **Permessi Vendita/Post-Vendita/Applicazioni**: rilascio27/10 con migration applicata (live20261027224328, sorgente20261027221833). ACL per pagina separate dal CC; non dedurre permessi da alias, ruolo operatore o chiavi CC. Gli admin attivi accedono sempre. Signed URL già emesse restano valide fino alla scadenza; i dati già visualizzati non sono recuperabili da una revoca. Vedi `docs/PERMESSI_PAGINE.md`.
- **`vendita_contratti.fascia_prezzo`**: dal 2026-06-26 contiene il **prezzo puntuale del device** (es. `"399.90"`), non più una fascia-range (`"250-599"`). La dashboard pezzi (migration `014`, regole seed in `dashboard_righe_giornaliera`) **non binara mai** per `fascia_prezzo` né `fascia_prezzo_in`, quindi il cambio è transparent per il conteggio mensile attuale. Se in futuro servisse raggruppare per fasce: aggiungere una colonna derivata o una regola DSL che faccia il binning lato dashboard. **Non re-introdurre la dropdown** in `upload-contratti-vendita.html` o `verifica_contratti.html` senza prima discutere.
- **Catalogo `vendita_reload` dismesso** (migration `035`, 2026-06-26): la dropdown Reload nel wizard upload-contratti, la sezione "Reload (catalogo)" in `admin-vendita-config.html` e il multiselect "Reload disponibili" nelle offerte sono **disabilitati** (UI nascosta o no-op via shim JS). La tabella DB `vendita_reload`, il link `vendita_offerte_reload` e la colonna `vendita_contratti.reload_id` sono **conservati** per dati storici — niente DROP. Le Netlify functions `vendita-config.js` e `admin-vendita-config.js` continuano a leggere/scrivere ma il wizard non invia più `reload_id` né nuovi link. Se serve riabilitare in futuro: ripristinare HTML/JS nei 3 punti citati e gli shim no-op in `upload-contratti-vendita.html`. **Non eliminare** la tabella DB senza prima migrare i contratti storici.
- **`vendita_contratti.smartphone_reload` + `smartphone_reload_modalita`** (migration `035`, 2026-06-26): non confondere con il vecchio catalogo Reload. Sono campi del singolo contratto, ricavati dalla riga "SMARTPHONE RELOAD SI/NO" del PDA. Il CHECK DB `vc_smartphone_reload_coerenza_chk` impone `modalita NOT NULL ⇔ smartphone_reload IS TRUE`: se vuoi cambiare smartphone_reload da true a false, **prima** azzera la modalita.
- **Import storico konahub completato** (2026-06-29): importati 1665 contratti + 1366 pratiche + 81 anagrafiche + dati post-vendita (217 fissi, 271 L&G, 10 allarmi, 8 assicurazioni) + switch (57) + apri/chiudi (36) + comodato (7) + ordini (27) + protecta (26) + ticket (136). Tutti i contratti con `stato_controllo='controllato'`, `stato_inserimento='inserimento'`, `origine_pratica='spontaneo'`. La migration `053` ha completato gli operatori mancanti delle pratiche, valorizzato `vendita_documenti.uploaded_by`, corretto a Cerea i 35 contratti storici del profilo Cerea ed eliminato 16 record documento duplicati senza cancellare i PDF. **81 anagrafiche nuove sono passaporti** (cluster='Consumer' a DB ma cf_piva contiene un codice passaporto, NON un CF italiano). Script di import in `database/imports/konahub/` (`.gitignored` per CSV/zip/docs). Backup pre-import in `database/backups/pre_cleanup_2026-06-29/`.
- **Cleanup konahub segnalazioni completato** (migration `036`, 2026-07-02): le 5 policy anon temporanee della `032` sono state revocate. La migration post-deploy `054` rimuove le residue policy di scrittura browser sul bucket; gli upload usano `upload-documento-modulo`.

---

## Quick reference

| Devo... | Faccio... |
|---|---|
| Aggiungere una nuova **regola di business** | Modificare in 3 punti: CHECK constraint DB + UI wizard + Netlify function di validazione |
| **Verificare un consenso** o gestire una revoca | Query/UPDATE manuale su `vendita_consensi_privacy`. Non c'è ancora UI admin. Per revoca: `UPDATE ... SET revocato_at=now(), revocato_motivo='...', revocato_da=<uuid_admin>` |
| Cambiare **testo informativa** | Modificare `_lib/pdf-consenso.js` e le costanti cartacea/digitale in `_lib/privacy-config.js`. Aggiornare insieme l'elenco versioni correnti; i record vecchi conservano la versione storica. Far revisionare da legale e renderizzare entrambe le varianti. |
| Cambiare **scadenza 24 mesi** | Modificare costante `VALIDITA_MESI` in `verifica-otp-privacy.js` E `upload-consenso-cartaceo.js`. Stessa logica `addMonthsClamped(now, N)` |
| Aggiungere un **tipo documento** | Aggiornare `vendita_documenti_regole`, UI admin in `admin-vendita-config.html`, e nome standardizzato in `upload-vendita-documento.js` (`suggestedFileName`) |
| Aggiungere una **categoria vendita** | INSERT su `vendita_categorie` + eventuale ramo in `validateCategorySpecificRules` (carrello function) + UI wizard se ha campi speciali |
| Sapere lo **stato reale dello schema** | Query a `information_schema` / `pg_*` dal SQL Editor Supabase (non fidarsi dei file in `/database/`) |
| Modificare le **regole di accesso pagine Call Center** | NON farlo da qui — è gestito dall'altro progetto. Coordinare con utente. |
| **Promuovere un utente ad Admin** o gestire i permessi CC | Dashboard → Admin → Gestione Utenti (`admin-utenti.html`). Bottoni "Rendi Admin"/"Rendi Operatore" + modale "Permessi CC". Solo accessibile se sei admin |
| **Aggiungere una nuova pagina al pannello Admin** | Nuova pagina `admin-<nome>.html` alla root con `css/admin-shell.css` + `js/admin-shell.js`, aggiungere mapping e voce nel reparto corretto di `admin-shell.js`, riusare guard pattern `Auth.richiediAuth()` + check `ruolo === 'admin'` (vedi sezione "Pannello Admin Mirox") |


### Recupero dei bug segnalati a settembre (05/10/2026)

Ticket verifica la riga restituita dall'UPDATE prima di mostrare successo ed
impedisce conferme simultanee. Il nome cliente resta fuori dagli handler inline.
Il catalogo vendita usa `MiroxApi.fetch(..., {__miroxReadRetry:true})`: un solo
retry GET dopo 350 ms per rete o HTTP 502/503/504, nessun retry di POST/upload,
abort o browser offline; ogni errore resta nella telemetria.
OTP: verifica unica in UI, reinvio bloccato durante la conferma, upload con
`privacy-pdf-storage` e un retry sullo stesso path `upsert:false`; un conflitto
dopo timeout e' accettato solo se il PDF riscaricato ha SHA256 identico.
UPDATE condizionale su pending/hash/tentativi, rilettura dopo risposta persa,
nessuna cancellazione del PDF referenziato; errore di rilettura conserva il file
per non eliminare un consenso eventualmente salvato. Errori tecnici a codici
chiusi con fase/request_id Guardian, senza OTP o dati cliente.
Il nome dei nuovi PDF OTP include l'UUID del consenso; i PDF storici non cambiano.
Timeout persistenti del provider e perdita di rete restano possibili: nessuna
promessa di eliminazione; eventi storici senza causa dimostrata sono archiviati
con nota di mitigazione, senza dichiararli risolti. Report completo in
`docs/GUARDIAN_BUG_SETTEMBRE_2026.md`. Schema/RLS CRM e CC invariati.

### Convenzione Guardian: vocali e correzione del requisito (06/10/2026)

Mai trascrivere dentro il webhook sincrono: accodare prima dell’ack e prima del
claim generale update. Fallimento DB → 503 ritentabile da Telegram, dedupe su
update_id; snapshot della richiesta per evitare di spostare un vocale dopo un
cambio conversazione. Helper `_lib/guardian-voice.js`, worker background e cron
Observer per recovery. Stesso GUARDIAN_WORKER_SECRET, firma su timestamp, nessun
nuovo secret. Trascrizione checkpoint prima del dialogo; risposta checkpoint
prima dell’invio, audit/memoria con ID stabile del job. Consegna incerta sospesa
contro duplicati; nuova copia soltanto dopo pulsante esplicito del proprietario.
Riclassificazione problema/miglioria solo su chiarimento esplicito del proprietario
per richiesta raccolta/ricevuto/in_attesa_approvazione: CAS, riepilogo aggiornato,
audit e scadenza approvazioni pendenti; nessuna patch o pubblicazione dal vocale.

Guardian06/10: i chiarimenti aggiornano il riepilogo anche per una richiesta già
classificata come miglioria; storico conservato e vecchie approvazioni pendenti
scadute. Nessuna implementazione o pubblicazione autorizzata dal dialogo.

Guardian06/10: collegamento `kona_ai_messaggi.voice_job_id` UUID con unicita
per autore; `id` messaggio resta bigint GENERATED ALWAYS e non va fornito
dal client. Migration additiva `20261006194000_guardian_voice_message_link.sql`,
privata Guardian, senza cambi CRM/Call Center. Errori coda distinguono fase e
codice tecnico ripulito, senza stampare testo dei vocali o segreti.

### Guardian: sviluppo da Telegram (06/10/2026)

Un comando diretto del proprietario, per esempio “Procedi con l’implementazione”,
avvia il worker `prepara_patch` sul repository senza un'altra analisi discorsiva.
Le altre formulazioni libere possono proporre `Sviluppa e verifica`; le domande,
negazioni, citazioni e condizioni non avviano lavoro tramite classificazione AI.
Anche i vecchi pulsanti `Analisi Guardian` avviano ora l'analisi Codex del codice.
La patch approvata include i test della branch, avviati dal risultato e recuperati
dal cron se il passaggio si interrompe. Consenso, origine del messaggio e hash
dei requisiti restano nei JSON delle approvazioni/esecuzioni; retry vocali e
richieste duplicate non avviano una seconda patch. Esiti senza modifica, domanda
concreta o blocco fermano la catena; i test falliti non ripartono in un ciclo.
Dopo i test viene proposta la pubblicazione: resta obbligatorio l'OK finale
Telegram sulla versione verificata. Secret, workflow, SQL e aree protette
continuano a richiedere revisione tecnica separata. Nessuna nuova env o tabella.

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

### Proposta KG-000023 — Customer Base con telefono (06/10/2026)

La modifica preparata è una configurazione dati additiva e non eseguita:
`netlify/functions/_lib/guardian-catalog-kg23.json` inserisce in modo
idempotente le offerte Consumer `Cambio Piano + Telefono Finanziato` e `Cambio
Piano + Telefono VAR`, entrambe a 1 punto complessivo con
`abilita_dispositivo=true`, e le due righe Day by Day corrispondenti. Il flag
del catalogo e il validatore condiviso mantengono i dati del telefono; le regole
Day by Day distinguono il tipo di acquisto. Non sono stati modificati schema,
RLS, RPC, tabelle condivise con il Call Center o produzione.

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

Convenzione materiale locale (28/10): `/tmp/`, `/output/` e `ed.hup` sono
ignorati da Git; contengono elaborati, documenti e scratchpad locali, mai
parte del codice da pubblicare. Dati di recupero e credenziali restano
esclusivamente in `.backup-private/`.

### Scanner documenti guidato (sviluppo 29/10/2026)

Step Documenti: prima QR temporaneo per acquisizione smartphone; alternativa esplicita PDF e preview manuale esistente. CIE sola o con tessera sanitaria facoltativa, carta cartacea/patente con tessera obbligatoria; acquisizione fronte/retro per ogni documento. Passaporto/Turista: PDF e controllo manuale, senza OCR identita anche se il tipo selezionato e diverso. Fotocamera web in memoria, nessuna scrittura galleria/storage locale; nessuna garanzia sul comportamento interno del sistema operativo/browser. Conferma umana soltanto dopo preview degli originali. CF da barcode decodificato server sui byte PDF e checksum, mai da valore inviato dal telefono o ricostruzione AI; scadenza e parti identita restano controllate, manuale se incerto. Tessera sanitaria solo fonte CF, non tipo/numero/scadenza dell’identita. Business conserva riscontro azienda PDA/anagrafica e CF rappresentante PDA/documento. Altri controlli serali e notifiche invariati; nessuna attivazione automatica del sistema.

Architettura frontend: `moduli/scanner-documenti.html`, `css/scanner-documenti.css`, `js/scanner-documenti-core.js` UMD/CommonJS, `scanner-documenti-mobile.js` e `scanner-documenti-ui.js`. Step5 Upload apre automaticamente il QR, senza riproporlo dopo scelta PDF o quando esistono gia documenti. PDF-lib browser dalla dipendenza fissata, copiato dalla build con licenza in `dist/js/vendor/`. Camera negata per ciascun documento HTML e alias, consentita solo sulla pagina scanner; wildcard Netlify mantiene le altre feature negate senza duplicare la direttiva camera. La pagina mobile non carica client Supabase o sessione CRM.

Architettura layer2: nuova POST `scanner-documenti` e helper `_lib/scanner-sessioni`, `_lib/identita-barcode`. Eccezione circoscritta al JWT: il ramo telefono richiede capability HMAC valida di10minuti e rilegge account/permesso Upload del proprietario, senza accesso ad altri record, download o dati CRM. Creazione/poll/download/cancel desktop richiedono JWT e `upload_contratti` (catalogo19pagine invariato). Token nel fragment subito rimosso, header API e solo hash SHA256 in tabella; mai query/log/referrer. Download solo operatore proprietario e snapshot cliente invariato. PDF massimo4MiB,2/4pagine secondo combinazione, upload atomico e immutabile, idempotenza byte/SHA. Cambio cliente/tipo/file invalida il QR; risposte tardive scartate. Cron pulizia operativo esistente elimina i temporanei scaduti, preservando i riferimenti quando Storage fallisce; nessun nuovo schedule o env. Foto e PDF sul telefono solo in memoria, liberati a invio/chiusura; tracce camera fermate anche se autorizzazione arriva dopo abbandono pagina.

Mappa Supabase: `vendita_scanner_sessioni` privata con operatore UUID logico, snapshot cliente limitato, pacchetto, token_hash, stato, sha256 e timestamp/scadenza; RLS ON, nessun privilegio PUBLIC/anon/authenticated, CRUD service_role e nessuna policy permissiva. Nessuna FK/RPC/schema/policy sulle tabelle condivise CC. Usa il bucket privato PDF-only `contratti-vendita`, path server `temp-scanner/<id>/documento.pdf`, mai upload diretto dal browser. Migration sorgente `20261029201139_scanner_documenti.sql`, registrata production `20261029202906`; verifica ACL/RLS e tabella vuota riuscita, advisor invariati salvo INFO atteso per tabella RLS senza policy. Codice non pubblicato fino a richiesta esplicita di push.

Stack: `qrcode@1.5.4`, `zxing-wasm@3.1.6`, `@napi-rs/canvas@1.0.13` fissati; Canvas e WASM moduli esterni Netlify, file WASM locale senza CDN. Decoder Code39/Code128/DataMatrix/PDF417 con checksum CF/omocodia, massimo8pagine,2scale/render massimo2600px e8MP, budget cooperativo12s, chiamate serializzate per istanza. Decoder non disponibile, limite superato o barcode multipli discordanti non approvano automaticamente. AI ancora impiegata per scadenza/parti documento e altri documenti, non come prova di barcode. Guida completa e collaudo dispositivi ancora necessario: `docs/SCANNER_DOCUMENTI_2026-10-29.md`.

### Debug scanner e recupero asincrono (29/10/2026, locale)

Scatto legato all’indice della facciata all’avvio; comandi Ripeti bloccati durante elaborazione/invio. Generazione pagina controllata dopo ogni await della preparazione PDF: abbandonare prima dell’inizio invio non avvia upload tardivi o ricrea il PDF in cache; richieste gia inviate possono essere gia state accettate. QR desktop riapribile mentre la creazione precedente viene revocata, senza riuso della promise del modal chiuso. Errori stato/download rete/5xx: massimo3retry con attesa progressiva2/4/6secondi, poi Riprova ricezione sulla stessa sessione; QR visibile conservato.410/403 non ritentati automaticamente. Errori infrastruttura della API scanner503. Se la risposta del salvataggio pronto e ambigua, rileggere lo stato: preservare file pronto/consumato con SHA corrispondente; se la rilettura fallisce non eliminare byte di esito incerto. Il decoder controlla entrambe le scale per ogni pagina, anche dopo CF trovato, e verifica il budget prima di ogni scala. Nessun nuovo schema/migration/env/cron o attivazione produzione; passaporto/Turista e conferma manuale invariati. Test specifici dei6bug inizialmente rossi, poi verdi; JPEG ruotato sintetico realmente renderizzato e decodificato. Guida scanner e promemoria aggiornati, collaudo fisico ancora necessario.

### Secondo debug scanner29/10 (locale)

Reset scanner soltanto nel reset completo confermato della pratica: CIE, TS facoltativa, nessuna scelta precedente; vale anche dopo invio. Richieste identita pendenti deduplicate per revisione, cliente/cluster/data/PDA/pacchetto/cittadinanza e riferimenti File, non una promise globale riusata per documenti differenti. Risposta vecchia non rimuove il blocco dei doppi click della nuova; invalidate chiude l’anteprima obsoleta, revoca URL e ignora eventi/Salva tardivi. QR generato prima della insert, nessuna sessione invisibile se generazione fallisce. get allowInactive esclusivamente per cancel del proprietario autenticato, mai telefono/status/download: consente ripulire sessioni gia annullate/scadute senza riaprirle. CAS upload verifica scadenza anche dopo validazione PDF, prima di Storage; creazione e download confrontano cluster oltre ai dati identita. UUID in formato completo validati prima della query. Stream file multipart sempre con listener error su scanner e verifica-identita-upload: upload interrotti rifiutati senza eccezioni non gestite. Passaporto riconosciuto dalla lettura impone comunque preview manuale anche con tipo CIE dichiarato per errore; passaporto dichiarato e Turista continuano senza OCR identita. Schema/RLS/cron/env e regole CF/scadenza/Business/permesso invariati; nessuna operazione production o browser. Guida scanner e promemoria aggiornati.

### Scanner: revisione di rilascio30/10/2026

Ramo di rilascio codex/scanner-rilascio nel worktree omonimo, basato su origin/main01a8470 e con i3commit scanner integrati. Planning, dashboard, shell e API personale identici al pubblicato; checkout originale e modifiche parallele preservati. Solo preparazione deploy, nessun push autorizzato da questa richiesta. Fonte attuale docs/SCANNER_COLLAUDO_RILASCIO_2026-10-30.md.

CF barcode univoco deve essere collegato al documento: pagina barcode tra fronte/retro dell’identita o CF stampato sul documento alla pagina corrispondente uguale a quello verificato. Scelta esplicita proprietario30/10: quando il CF e solo sulla tessera sanitaria, confrontare nome e nascita fra identita e tessera, con evidenze sulle rispettive pagine e CF tessera collegato. Normalizzare ordine dei nomi/diacritici; nascita identica. Dati mancanti/discordanti o un CF diverso stampato sull’identita richiedono preview manuale. Nessun nuovo blocco generale nome OCR contro anagrafica e nessun calcolo CF dal nome. Tool identita con cinque campi tessera separati: tessera_fronte_presente, tessera_retro_presente, tessera_nome, tessera_nascita, tessera_fiscale. Se tessera richiesta, facciata incerta/mancante→manuale, anche serale quando non riusabile la ricevuta. Ricevute e riuso serale rifiutano cluster espliciti differenti, con compatibilita per cluster legacy assente. Versioni lettore/cache e motore2026-10-30.1.

storeIdentityForContracts rilegge le righe dopo insert di esito incerto: se tutti i path/contratti/cliente/tipo/SHA coincidono recupera successo, altrimenti conserva file con stato non dimostrato; compensazione solo dopo assenza verificata. Upload definitivo gestisce errori stream. Due risoluzioni barcode distinte anche per PDF fotografici. Controlli browser4MiB per file/allegato e totale identita prima delle function/pratica; PDF troppo grandi restano selezionati e si chiede copia piu leggera/smartphone, nessuna ricompressione automatica. Sorgenti legacy backend20MB non superano i limiti HTTP del servizio. Lettura API identita/Business con deadline condivisa42s: timeout SDK limitato al residuo, decoder entro residuo12s e fallback manuale se esaurito; native PDF budget cooperativo.

QA:601test Node22, workflow sintetico end-to-end e SQL isolato; scripts/check-scanner-package.mjs costruisce4bundle via zisi temporaneo e prova PDF/Canvas/WASM/ricevuta dall’archivio isolato. MIROX_ZISI_MODULE e solo variabile QA locale, non env Netlify. QA su darwin/arm64, CI Linux e camera iPhone/Android verificabili dopo pubblicazione/collaudo; non dichiarare test reali gia eseguiti. Preflight Supabase read-only: sessioni0, RLS ON, accesso server-only, bucket privato, modalita collaudo/email collaudo attive,0collaudi in coda/0verifiche in corso. Nessuna scrittura production o email.

Dipendenze rilascio30/10: Nodemailer10.3.1 e fflate0.8.3 fissati, lockfile aggiornato, npm audit0avvisi. Nodemailer10 richiede Node>=20, soddisfatto da Node>=22 del progetto; API createTransport/sendMail CommonJS verificate con server SMTP esclusivamente locale e MIME dal bundle, nessuna consegna esterna. Export ZIP/UTF8 e suite completa601test verdi. Nessun destinatario/template/configurazione cambiati.

Pubblicazione autorizzata30/10: eecf513,5ab9fc6(attese test hash deterministiche) e0fbf10d(policy fotocamera completa solo _headers, senza override TOML) su main. CI41083344587LinuxNode22:601/601,0skip. Netlify6ae4bb2618ffddc7ea3b1a45 online, asset identici e3API401 senzaJWT. HTTP conferma una sola direttiva camera=self scanner.html/extensionless e camera=() su Upload, no-store scanner. modalita collaudo/email_collaudo=true confermata via SELECT, nessuna pratica/sessione/verifica/email avviata o modifica DB/env. Camera reale e documenti col proprietario ancora da collaudare; planning pubblicato preservato.

### Recupero manuale identita30/10 dopo segnalazione pratica bloccata

Regola richiesta dal proprietario: un errore del controllo documentale non deve impedire l’inserimento. OCR/barcode/parser indisponibili producono esito da confermare; HTTP/rete/risposta malformata e timeout client45s aprono comunque anteprima locale. Differenze modulo/CRM sono avvisi espliciti con dati affiancati, non errori prima della lettura. Ricevuta legata al cliente del modulo che verra salvato dal flusso esistente; snapshot CRM precedente conservato in crm_customer. Nessuna scrittura anagrafica nella verifica e nessun allentamento globale di sameCustomer: modifiche successive invalidano ancora il controllo.

verifica-identita-upload accetta anche multipart action=manual_preview con conferma: massimo6campi per cliente/data/PDA/pacchetto/action/conferma. Valida accesso, dati, PDF/hash e attestazione, emette ricevuta manuale senza OCR/parser/barcode ne requisito di un precedente token. Firma HMAC, autore,4ore, file esatti, data/scadenza e cittadinanza/permesso VAR restano vincolanti. L’anteprima puo essere verificata anche aprendo ciascun originale a dimensione intera e attestandolo; l’errore di registrazione non chiude il modal e permette retry. Nessun cache di un esito incompleto o risposta obsoleta.

Business: se la lettura PDA fallisce, loadManual conserva path/hash/azienda senza approvare dati OCR. Operatore verifica e riporta CF personale su documento e PDA; solo la conferma preview puo creare fonte manuale approvata. assertSources abbina prima temp_path e codice normalizzato dal contratto, poi file definitivo/SHA, rifiuta riuso della stessa fonte per codici diversi e byte cambiati. Riuso serale solo stessa identita/cliente/PDA; un parser identita fallito non annulla una conferma gia valida su stessi byte. Gli altri controlli serali restano automatici. Nessuna nuova tabella, migration, env o invio. Guida docs/IDENTITA_RECUPERO_MANUALE_2026-10-30.md.

Rilascio autorizzato31/10: ff1737a su main, CI41179390259LinuxNode22 verde611/611,0skip; Netlify6ae593db85cb755b0859a322 online. Config commit,7asset JS/CSS, header camera e3API401 senzaJWT verificati. SELECT conferma collaudo/email_collaudo=true. Nessuna verifica cliente, sessione scanner o email di prova avviata; nessun browser usato.
