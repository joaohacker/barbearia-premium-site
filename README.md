# Santo Ofício Barbearia

Site institucional responsivo de uma barbearia premium, com apresentação de serviços, equipe, depoimento, localização e agendamento integrado ao WhatsApp.

## Recursos

- Layout responsivo para celular, tablet e desktop
- Menu móvel acessível
- Catálogo de serviços e profissionais
- Formulário com máscara de telefone e validação de data
- Solicitação de agendamento pelo WhatsApp
- SEO social, dados estruturados e manifesto web
- Respeito à preferência de movimento reduzido

## Executar localmente

```bash
npm install
npm start
```

O site ficará disponível no endereço exibido pelo terminal.

## Testes

Com Node.js 18 ou superior, execute:

```bash
npm test
```

Os testes usam o executor nativo do Node.js e verificam se o servidor responde
com HTTP 400 a URLs malformadas sem encerrar o processo, além de preservar o
atendimento de arquivos válidos e as respostas HTTP 404.

## Personalização

Antes de colocar o site em produção, atualize em `index.html` o nome da empresa, telefone, endereço, Instagram, preços e profissionais. O número do WhatsApp também aparece em `script.js`.

## Tecnologias

HTML5, CSS3 e JavaScript, sem framework ou dependências em tempo de execução.
