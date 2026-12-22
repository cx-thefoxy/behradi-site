YOUR SITE
  index.html       Home
  favorites.html   Favorites
  music.html       Music
  studio-9k2.html  Your editor (nothing links to it)
  christmas.html   Tree, wishes, presents, room, easter eggs (linked in December)
  tree.js, more.js  Tree, calendar, card maker, quiz, game
  mailbox-7q4.html Your letters, opens on December 25
  setup.sql        Database setup for letters
  content.js       Everything the editor changes
  xmas.js, xmas.css  Christmas hats and stockings (on by date, set in the editor)

PUT IT ONLINE WITH GITHUB PAGES (free)
1. Make a GitHub account, then a new public repository, for example "mysite".
2. Upload all these files to it (Add file > Upload files). Keep the images folder.
3. Settings > Pages > Source: "Deploy from a branch", branch main, folder /(root). Save.
4. Your site: https://YOURNAME.github.io/mysite/

MAKE YOUR PRIVATE KEY
1. GitHub > Settings > Developer settings > Personal access tokens > Fine-grained tokens.
2. Repository access: only "mysite".
3. Permissions: Contents > Read and write.
4. Copy the token and keep it secret.

EDIT
Open https://YOURNAME.github.io/mysite/studio-9k2.html
Repository: YOURNAME/mysite. Paste the token. Change things. Press Publish.

New look: upload modern.css and the fonts and images folders too.

SECURITY
The editor asks for a password first (editor.js keeps only its hash). Do not write the password into any file here.
The password only hides the screen. Your token is what really protects the site.
Anyone who finds the editor page can open it, but cannot change your site without your token.
Never send the token to anyone or put it in a file in the repository.
You can rename studio-9k2.html to another name.

PRIVATE LETTERS (free Supabase database)
1. Make a project at https://supabase.com
2. Open setup.sql, change CHANGE-ME@example.com to your email, paste all of it in SQL Editor, Run.
3. Authentication > Users > Add user: the same email, a strong password, "Auto confirm".
4. Authentication > Sign In / Providers: turn OFF "Allow new users to sign up".
5. In your editor paste the Project URL and the PUBLISHABLE (anon) key, Publish.
   Never use the secret / service_role key.
6. Read letters at mailbox-7q4.html with that email and password, from December 25 (Tehran time).

WHO CAN READ A LETTER
- Before Christmas: only its writer, from the same browser. They can change it.
- From Christmas: only you.
- You own the database, so the Supabase Table Editor can show letters early.
  The site never will. Keep the surprise: do not open that table.
- A writer who clears their browser data loses access to edit their letter.
