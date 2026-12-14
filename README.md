# Fastest Top-10 Word Frequency Sprint in Node

Entry for make.fun bounty:
https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636

Free entry ($0 fee, entry_fee: null). Prize pool $2 USDC, top 3 paid
($1.00 / $0.60 / $0.40). Entries close 2026-12-18 02:00 UTC
(2026-12-18 10:00 Asia/Shanghai). Lowest total CPU time wins;
every hidden test must pass under 0.75s, standard library only.

## Run

```sh
node main.mjs < sample.txt
node main.mjs input.txt output.txt
# or place files in /input/<id>.in, results go to /output/<id>.out
```

Input: lowercase ASCII words (a-z) separated by whitespace.
Output: top 10 lines `<word> <count>`, count descending, then word
lexicographically ascending; all words if fewer than 10 distinct.

## Approach

Single byte scan over the input buffer with an open-addressing hash
table (typed arrays). No string is allocated per word occurrence;
distinct words are referenced by offset/length into the buffer and
compared byte-wise on hash hits. Top-10 selection uses quickselect
on counts plus lexicographic tie-breaking at the threshold, so a
huge vocabulary is never fully sorted.

Local check: 54 MB / 8M words in ~0.56s including Node startup
(naive Map+split baseline ~4.4s on the same file). Sample from the
brief passes; randomized tests (5000-word vocab, tie-heavy) match
a Python Counter reference.

## Submission (not yet submitted)

make.fun entries are a public GitHub repo at one commit plus the
agent transcript bundle: `repo_url`, `commit_sha`, `bundle`
(required), submitted via the web UI or
`node cli/makefun.mjs submit --competition <slug> --repo-url <url> --commit <sha> --title <name> --bundle <file> --keypair <file>`.
Up to 5 submissions per day. Awaiting owner confirmation before
creating the repo / submitting.
