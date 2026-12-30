> 🌐 **Language:** [🇻🇳 Tiếng Việt](./install-extension_vi.md) · 🇬🇧 English (current) · [🇯🇵 日本語](./install-extension_ja.md)

# Install, update and remove extensions

## Introduction
This page is for people who run an S-Cart Rust site: install themes and plugins, move to a new version, go back to the old one, remove them. A table of errors for refused packages is at the end.

## At a glance

```mermaid
stateDiagram-v2
    [*] --> Waiting: Install
    Waiting --> Running: Approve
    Running --> Off: Turn off
    Off --> Running: Turn on
    Off --> [*]: Remove
    Waiting: Waiting for approval
    Running: Running
    Off: Turned off
```

- **Everything can be done in the admin area**, under **Extensions** (`/gp247_admin/extension`), or with the `gp247:ext-…` commands. Both do the same.
- **The shop stays open** while you install, update or remove.
- **A refused package leaves nothing behind**, and the running version stays as it is.

The commands below are for Docker, run in `deploy/docker`. Without Docker, go to `/opt/s-cart/current` and replace `docker compose exec web s-cart` with
`sudo -u s-cart ./s-cart`.

## Install

**In the admin area**

1. The first time you get a package from somebody: add their public key under **Trusted keys**; the site asks for your password again. See [Sign a package](./sign-package.md#trust-the-key-on-a-site).
2. Under **Extensions**, choose the `.zip` file and press **Import file**.
3. Press **Review**, read the permissions, then **Approve and activate** or **Reject**.

![Upload package with the file notice-plugin-1.0.0.zip chosen and the button Import file](./images/install-extension-upload_en.png)

![The list of extensions: Shop notice waits for approval, with the buttons Review and Reject; the rows below are running, with the buttons Disable, Back to previous version and Remove](./images/install-extension-list_en.png)

**With commands**, when the package folder (or `.zip` file) is in `~/my-extensions`:

```sh
docker compose run --rm --no-deps --volume ~/my-extensions/notice-plugin:/package:ro \
  web gp247:ext-install /package
docker compose exec web s-cart gp247:ext-approve plugin ShopNotice
docker compose exec web s-cart gp247:ext-list
```

Before it asks for confirmation, `gp247:ext-approve` prints the permissions, the outside addresses, and what an external service will do. For a theme, replace `plugin` with `template`. In a script, add `--force` to the commands that
ask for confirmation; add `--json` for output a program can read.

**Is it on after approval?** The first approval turns it on for every store. A theme is different: a store only changes when you choose it in **Customize theme**.

## Turn on and off

```sh
docker compose exec web s-cart gp247:ext-disable plugin ShopNotice
docker compose exec web s-cart gp247:ext-enable plugin ShopNotice
```

It takes effect after about a second. Add `--store <store id>` to change a single store, when the extension declares `storeScope` as `store`.

## Update

Install the new version just like the first one. Its version number must be higher than the running one.

| The new version | What happens |
|---|---|
| Same permissions | Runs right away |
| Other permissions | Waits for your approval. The old version runs until then |
| Signed with another key | Refused (`signer_changed`), even when that key is trusted too |

Saved settings are kept through updates.

## Go back to the previous version

```sh
docker compose exec web s-cart gp247:ext-rollback plugin ShopNotice
```

In the admin area it is the button **Back to previous version**. The site keeps the last two versions of each extension, so you can go back one version.

## Remove

```sh
docker compose exec web s-cart gp247:ext-uninstall plugin ShopNotice
```

The command deletes the files of the extension and **keeps its settings**: install it again and they are used again. For a theme that a store is using, choose another theme first. Extensions that come with
S-Cart can only be turned off, not removed.

## Extensions and updating or backing up S-Cart

- **Updating S-Cart does not remove installed extensions.** They are in the storage folder, apart from the program.
- **A backup must include the storage folder** (the `storage` volume), not only the database. With a database but no files, an extension shows "Files missing": install the same package again, or press **Forget**.
- **Do not edit the files of a package on the server.** `gp247:doctor` reports it on the line `extension_integrity`. Edit them on your computer, raise `version`, sign again, install again.

## Refused packages: causes and fixes

**Signature and key**

| Error code | Cause | Fix |
|---|---|---|
| `signature_untrusted` | The package is not signed, or its key was not added or was revoked | [Sign the package](./sign-package.md), or add the key to **Trusted keys** |
| `signature_invalid` | `checksums.json` or `signature` was changed | Sign again |
| `checksum_mismatch` | A file was changed after signing | Sign again |
| `unlisted_file`, `missing_file` | A file was added or deleted after signing | Sign again |
| `signer_changed` | The new version is signed with another key than the running one | Sign with the old key; if it is lost, remove the extension and install again |

**Packing**

| Error code | Cause | Fix |
|---|---|---|
| `invalid_layout` | The `.zip` wraps one more folder, or an HTML or language file is written wrongly. The message names the file | Zip the content of the folder, not the folder; fix the file it names |
| `unsafe_entry` | There is a hidden file such as `.DS_Store`, a name with accents or spaces, or the `.zip` was made with the old `Compress-Archive` | Delete or rename the file, zip with another tool |
| `file_not_allowed` | There is a type of file that is not allowed, such as `README.md` or `.php` | Delete that file |
| `package_too_large` | Over the size limits | Make images smaller; a file is at most 2 MB |

**The description file `gp247.json`**

| Error code | Cause | Fix |
|---|---|---|
| `invalid_manifest` | A key is missing or has the wrong type. `version` takes digits only | Follow the message |
| `platform_unsupported` | `platforms` has no `rust`: the package is for the PHP edition | Find the one for Rust |
| `tier_unsupported` | A kind of extension for a newer S-Cart | Update S-Cart |
| `not_compatible` | `requireCore` does not include the running version, or a required extension is missing | See the version with `gp247:info`; install the missing extension |
| `key_reserved` | `configKey` is taken by another extension or by a setting of S-Cart | Change `configKey` |
| `permission_undeclared` | Something is used without declaring its permission | Add the permission it names |
| `permission_out_of_tier` | A permission this kind of extension cannot have | Take that permission out |

**Version and state**

| Error code | Cause | Fix |
|---|---|---|
| `already_installed` | This very version is there already | Raise `version` |
| `downgrade_refused` | The version is lower than the running one | Use the command to go back |
| `template_in_use` | A store is using the theme | Choose another theme first |

Errors of external services (`service_…`): see the [page about external services](./create-service-plugin.md#qa).

## Q&A

**Q1: Which permissions should I allow?**

→ Read them and ask: does this package have a reason to need it? Look hardest at `storefront.scripts` (it runs JavaScript on your customers' devices) and at outside addresses. If you do not trust the maker, do not install it.

**Q2: I installed a plugin but the shop looks the same.**

→ If the plugin has a block, place it in **Layout block**. A theme has to be chosen in **Customize theme**.

**Q3: Can I also delete the settings of a plugin for good?**

→ There is no command for that yet. Settings left behind do not affect the shop.

---

<sub>📅 **Last updated:** 2026-12-30 · ✍️ **Author:** GP247</sub>
