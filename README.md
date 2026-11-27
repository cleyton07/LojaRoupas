# SEV7N — E-commerce Streetwear Masculino

E-commerce completo da marca **SEV7N** desenvolvido com Next.js (App Router), TypeScript, Tailwind CSS, Lucide React, PostgreSQL e Prisma ORM.

## Estrutura do Projeto

- `src/app/` — Páginas públicas (`/`, `/shop`, `/produto/[slug]`, `/carrinho`, `/checkout`, `/login`, `/minha-conta`), painel administrativo (`/admin/*`) e rotas de API (`src/app/api/*`).
- `src/components/` — Componentes reutilizáveis (`Header`, `Footer`, `ProductCard`, `ProductGrid`, `ProductGallery`, `SizeSelector`, `CartDrawer`, `Button`, `Modal`, `AdminSidebar`, `AdminHeader`).
- `src/services/` — Regras de negócio para catálogo, carrinho e criação atômica de pedidos/estoque.
- `src/lib/` — Cliente Prisma, autenticação JWT/cookie (`jose` + `bcryptjs`), validadores Zod, formatação e abstração de gateway de pagamento (`src/lib/payment.ts`).
- `prisma/` — Schema PostgreSQL (`schema.prisma`) e seed inicial (`seed.ts`).
- `public/images/` — Imagens locais da campanha e catálogo (substitua pelos arquivos oficiais mantendo os nomes ou atualizando `prisma/seed.ts` / painel admin).

## Configuração Local

1. Instale as dependências:
   ```bash
   npm install
   ```

2. Configure o arquivo `.env` a partir de `.env.example` com a string de conexão do PostgreSQL local:
   ```env
   DATABASE_URL="postgresql://USUARIO:SENHA@localhost:5432/sev7n_store?schema=public"
   AUTH_SECRET="sua-chave-secreta-segura-com-32-caracteres"
   NEXT_PUBLIC_SITE_URL="http://localhost:3000"
   ```

3. Crie o banco `sev7n_store` no PostgreSQL, aplique o schema e popule os dados iniciais:
   ```bash
   npx prisma generate
   npx prisma db push
   npm run db:seed
   ```

4. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```

## Credenciais de Desenvolvimento (Seed)

- **Admin (`/admin`)**: `admin@sev7n.com.br` / `Sev7n@Admin2026`
- **Cliente (`/minha-conta`)**: `lucas.mendes@sev7n.com.br` / `Sev7n@Cliente2026`
- **Cupons**: `SEV7N10` (10% OFF acima de R$ 150) e `DROP50` (R$ 50 OFF acima de R$ 350)
