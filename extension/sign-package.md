> 🌐 **Language:** [🇻🇳 Tiếng Việt](./sign-package_vi.md) · 🇬🇧 English (current) · [🇯🇵 日本語](./sign-package_ja.md)

# Create a key and sign a package

## Introduction
This page shows makers of themes and declarative plugins how to create a signing key, sign a package, and have a site trust that key. After reading it you have a pair of keys, you know where to keep
them, and you know what to do when a key is lost or leaked.

## At a glance

```mermaid
flowchart LR
    A["Create a key<br/>(once)"] --> B["Add the<br/>public key<br/>to the site"] --> C["Sign the<br/>package (each<br/>version)"] --> D["Install"]
```

- **The secret key** signs. Only you keep it.
- **The public key** goes to the site. With it, the site knows that the package is yours and that nobody changed it.
- **Change one character after signing** and the package is refused. Sign again after every change.

External services and plugins written in Rust do not need this step.

## Before you start

- A computer with Docker and the S-Cart Rust image. This page calls the image `s-cart:local`, the name used in the Docker installation guide. If yours has another name, use that one;
  `docker images s-cart` shows it.
- A Linux terminal. On Windows use WSL (Ubuntu for example), not PowerShell.
- A working folder **outside** the source code of the site:

  ```sh
  mkdir -p ~/my-extensions
  cd ~/my-extensions
  ```

The commands that create keys and sign need neither a running site nor a network.

## Create a pair of keys

1. Run this in `~/my-extensions`:

   ```sh
   docker run --rm --user "$(id -u):$(id -g)" --env LOG_LEVEL=error --volume "$PWD:/work" \
     s-cart:local gp247:ext-keygen /work/keys --name my-shop
   ```

   Result: a folder `keys` with two files.

   | File | What it is |
   |---|---|
   | `my-shop.secret.json` | The **secret** key |
   | `my-shop.public.json` | The public key, free to give to anyone |

   The command never overwrites an existing key: with a name already used it stops and says `already exists`.

2. Put the secret key in the right place:
   - Copy it to a second safe place, such as a password manager.
   - Do **not** keep it on the server of the site. The server only needs the public key.
   - Do **not** put it in Git, send it by e-mail or chat, or leave it in the package folder.

## Trust the key on a site

**Option 1: in the admin area**

1. Open **Trusted keys** (`/gp247_admin/extension/keys`).
2. Paste the `publicKey` value of the file `my-shop.public.json`, then give it a label you will recognise.
3. Enter your own administrator password and press **Add key**. The site asks for it so that somebody who sits down at your open computer cannot add a key of theirs.

![The form Add key filled in with the public key, a label and the current password; the button Add key is at the right](./images/sign-package-keys_en.png)

**Option 2: with a command**, in the site's `deploy/docker` folder:

```sh
docker compose exec web s-cart gp247:ext-key-add "<publicKey>" --label "My shop"
docker compose exec web s-cart gp247:ext-key-list
```

The first command asks for confirmation. In a script, add `--force`.

> ⚠️ **Note:** adding a key means the site accepts **every** package signed with it. Add only your own keys or those of people you trust.

## Sign a package

1. Put the package folder in `~/my-extensions`, for example `notice-plugin`.
2. Sign it:

   ```sh
   docker run --rm --user "$(id -u):$(id -g)" --env LOG_LEVEL=error --volume "$PWD:/work" \
     s-cart:local gp247:ext-sign /work/notice-plugin --key /work/keys/my-shop.secret.json
   ```

   Result: a line `Signed 5 file(s) with key …`; the number depends on the package. The package folder now also has `checksums.json` (the list of files) and `signature`.

3. Make a `.zip` if you want to upload it in the admin area. Zip the **content** of the folder, not the folder itself:

   ```sh
   (cd notice-plugin && zip -r ../notice-plugin-1.0.0.zip .)
   ```

   On Windows, `Compress-Archive` of Windows PowerShell 5.1 writes the wrong folder separator, and the package is refused (`unsafe_entry`). In the Command Prompt, use the `tar` that comes with
   Windows:

   ```bat
   cd notice-plugin
   tar -a -c -f ..\notice-plugin-1.0.0.zip *
   ```

A signature shows whether a file was changed. It does **not** say whether the content of the package is right; the site checks that when you install it.

## When a key is lost, leaked or replaced

| Situation | What to do |
|---|---|
| The secret key is **lost** | Create a new key and add it to the site. Running packages keep running, but a package signed with the new key **cannot** update the old one (`signer_changed`): remove the old one and install again |
| The secret key is **leaked** | Revoke it on every site at once, create a new key, sign the packages again. Check whether anybody installed an unknown package meanwhile |
| You no longer use somebody's key | Revoke that key |

Revoke on the **Trusted keys** screen, or with a command. The key id is the 16 characters that `gp247:ext-key-list` prints:

```sh
docker compose exec web s-cart gp247:ext-key-revoke <key id>
```

Revoking only stops later installations. A package already installed with that key **keeps running**; `gp247:doctor` reminds you on the line `extension_integrity`. If you no longer trust the package, turn it
off or remove it.

> ⚠️ **Note:** a revoked key **cannot be added again** on that site. Revoke only when you are sure; to go on, you create a new key, remove the old packages and install versions signed with the new
> key.

When you remove a package and install it again, its saved settings are kept.

## Q&A

**Q1: I only use it on my own site. Can I skip signing?**

→ No. A package without a signature is always refused (`signature_untrusted`). That way a site never runs a package somebody changed on the way.

**Q2: Can one key sign several packages?**

→ Yes. Use one key for all your extensions.

**Q3: Do I need one key per site?**

→ No. Add the same public key to each site.

**Q4: What if the package folder has a `.DS_Store` or a `README.md`?**

→ The signing command still works, but the site refuses the package (`unsafe_entry`, `file_not_allowed`). Delete those files and sign again.

---

<sub>📅 **Last updated:** 2026-12-30 · ✍️ **Author:** GP247</sub>
