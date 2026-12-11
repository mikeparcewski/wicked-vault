# Runtime and storage — wicked-vault

`WICKED_RUNTIME` belongs to Crew authentication. Vault does not read or validate
it: evidence commands work when Crew selects the team profile as well as when
the variable is unset.

Vault records evidence in the git-native `.wicked-vault/` file store. Evidence
can be shared through git; this change does not add a Postgres driver or move
existing evidence. Select the repository with the CLI's `--cwd` option or the
library's root argument. `WICKED_STORE_URL` configures Estate stores and does
not select Vault storage.

The former `resolveRuntimeProfile` and `assertRuntimeSupported` helpers have
been removed. Callers should invoke the evidence operations directly; Crew
owns authentication and Estate owns its store selection.
