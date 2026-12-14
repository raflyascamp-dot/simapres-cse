<!doctype html>
<html lang="id">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="csrf-token" content="{{ csrf_token() }}" />
    <link rel="icon" type="image/png" href="/cse-logo.png" />
    <title>SIMPRESTASI PILKOM — CSE Champions | Pendidikan Ilmu Komputer UPI</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Poppins:wght@600;700;800&display=swap"
      rel="stylesheet"
    />
    @viteReactRefresh
    @vite(['src/index.css', 'src/main.tsx'])
  </head>
  <body class="bg-[#F4F7FC] text-slate-900 antialiased">
    <div id="root"></div>
  </body>
</html>
