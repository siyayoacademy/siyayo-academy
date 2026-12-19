# NAV-01 — Knowledge Sector Registry · v1.1.0 candidate

## Revisão local proposta v1.2.0 — 19/12/2026

O autor homologou a implementação local das oito conexões K12–K19, além do
NOUN publicado. A lista fechada de nove identidades está em `authorization.associations`
do JSON: K11/ROOT-125/MR-104/nouns/01; K12/ROOT-130/MR-105/pronouns/02;
K13/ROOT-150/MR-106/articles/06; K14/ROOT-155/MR-107/adjectives/04;
K15/ROOT-166/MR-108/adverbs/05; K16/ROOT-173/MR-109/prepositions/07;
K17/ROOT-189/MR-110/conjunctions/08; K18/ROOT-198/MR-111/numerals/10;
K19/ROOT-202/MR-112/interjections/09. Cada registro inclui caminho e autorização
individual; o destino é introdutório/exploratório, sem autoridade avaliativa.
MR-111 **Numbers → NUMERAL** foi expressamente homologado com esse limite.

As 113 identidades editoriais não mudam; MR-104–112 permanecem NOT_VERIFIED e
human_homologation:false. Permanecem 56 associações null sem autorização.
O snapshot integral de autorização/validação v1.1.0 é preservado em `history`.
Campos `proposed_route`/`route_status` continuam o inventário histórico; não
representam o estado produtivo atual nem autorização adicional. MAIN publicada
é `0e7134fbea5dd23b83acea5076eb796d66e2fe7a`, com apenas NOUN ativo.

**Commit-fonte excepcional autorizado em 19/12/2026:** o novo blob será fixado
em um único commit local exclusivo desta fonte e deste registro documental para
fornecer uma referência imutável ao pin. O autor confirmou o blob
`74ff680429f6adb6045431ae78b8fea3f07b1306`. `source-pin.json` e a projeção publicada
não devem apontar falsamente para um commit que não contém este novo blob.
Após autorização e criação do commit-fonte, atualizar o pin e gerar a projeção
pelo gerador estrito, sem edição manual ou bypass. PERAÍ para demais commits, push, PR,
merge e publicação. Os parágrafos datados abaixo preservam o histórico v1.1.0.

13 December 2026. Local NAV-03 NOUN pilot authorized on 12 December and accepted
by the author on 13 December (9/9 human checks). Local consolidation commits are
authorized; push, merge and publication remain in PERAI. This is not editorial
completion or additional assessment authorization.

The canonical JSON at this same path preserves twenty sectors, 113 original MR
identities and 65 associations. Exactly one association is authorized locally:
K11 / ROOT-125 / MR-104 / chapters / nouns / chapter 01 /
`chapters/01-nouns/chapter.json`. It opens introductory exploratory study. It is
not editorial completion, assessment authority, credit or Green Pass.
MR-104 remains `NOT_VERIFIED`, `human_homologation=false`.
Eight other declared targets and 56 null targets remain inactive.

Provenance: preceding NAV-01 blob `6d35e35c01bff2c7f7b9c22a1c8868eea5af134d`
at governance `8558f7d60c1614fae0065119da2b2cb9ca3f6e92`; its version,
authorization and validation snapshot are retained in `history`.
Inherited sector `proposed_route`/`route_status` fields describe that historical
inventory; `/knowledge/` was published by NAV-02.2.R. The current pilot's local
authorization is explicit in `authorization` and the one destination record.
No whole-branch governance merge is involved.

`scripts/knowledge/source-pin.json` pins the exact UTF-8/LF candidate blob.
The immutable source commit is `72d5b102136eee22e07b19584ce19b18947e1d22`;
its NAV-01 blob remains `adcfd6c9a5a59004c9870dcae3724a6e9ac28abc`.
This is a local Git reference, not a claim of remote publication. A separate
integration commit can reference it without self-referential commit hashing.
`generate-projection.py` derives `knowledge/sector-projection.json` directly;
do not edit the projection by hand. The schema recognizes only the exact
authorized sector/root/unit/surface/target combination. All other activations
continue to fail. No new canonical connection ID is introduced.

The existing Content Engine receives
`index.html?sector=K11&unit=MR-104&chapter=nouns&lang=en` (also es/pt).
The URL names the authorized entry. Ordinary free chapter/slide reading remains
available and its position is retained in that browser history entry. A fresh
tab opens the NOUN entry; reload restores the current reading position.
Return uses the validated previous Navigator entry where available, otherwise
an internally constructed K11/MR-104 address. No arbitrary return URL is accepted.
No learner, session, Skill, Evidence or profile is included in the URL/history.

Current publication baseline is MAIN `e9f4c3f3f9d6a2154d7ab19972b1fa5128a7e012`.
The pilot is locally consolidated on that merge, not a published release.
See [human acceptance and the remaining profile caveat](NAV03-NOUN-PILOT-CONSOLIDATION-20261213.md).
The prior NAV-03 audit ZIP remains immutable, SHA-256
`b7389a40c133a1bc99a951a6f410a5f905883d843e93e3c8d2c75ef11945a29e`.
