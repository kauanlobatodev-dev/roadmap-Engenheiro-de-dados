# Roadmap de Engenharia de Dados - Site Interativo

## 🚀 Como acessar

1. **Site publicado**:
   - URL: https://kauanlobatodev-dev.github.io/roadmap-Engenheiro-de-dados/

2. **Pré-visualização local**:
   - Execute `python3 -m http.server 8000` na pasta do projeto
   - Acesse http://localhost:8000/

3. **Estrutura dos arquivos**:
   - `index.html`: Página principal com 14 seções organizadas
   - `css/style.css`: Estilos base
   - `css/app.css`: Estilos interativos (progresso, checklist, timer, notas)
   - `js/main.js`: Scroll suave, navegação ativa
   - `js/app.js`: Progresso, checklist, timer, notas, export/import, persistência

3. **Funcionalidades principais**:
   - 📈 Progresso por fase (0-100%) com botões de ajuste
   - ✅ Checklist interativa com 110+ itens verificáveis
   - ⏱️ Timer Pomodoro (25/5/50 min) flutuante
   - 📝 Notas por fase (modal modal)
   - 📤 Exportar progresso como JSON
   - 📥 Importar progresso de arquivo JSON
   - 📊 Progresso geral e por fase
   - 🔥 Streak de estudos diários
   - 💾 Persistência total no localStorage

## 🚀 Como usar

1. **Acompanhe seu progresso**:
   - Clique nos botões `+` / `−` / `✓ Concluir` nas fases
   - Marque os checkboxes nos itens da checklist
   - Use o timer Pomodoro para organizar seus estudos
   - Adicione notas em cada fase para documentar sua jornada

2. **Acompanhe o progresso geral**:
   - A barra global no topo mostra o progresso geral (média das fases)
   - O contador de sessões e dias de streak ajuda a manter a motivação

3. **Documentação e exportação**:
   - Use o botão `📝 Notas` para registrar anotações por fase
   - Exporte seu progresso completo como arquivo JSON
   - Importe seu progresso de um arquivo JSON anterior

4. **Ajuste conforme sua evolução**:
   - O site salva seu progresso automaticamente no localStorage
   - Você pode exportar e reimportar seu progresso a qualquer momento

## 📱 Responsividade

O site é totalmente responsivo e funciona em:
- Desktop (1024px+)
- Tablet (768px-1023px)
- Mobile (767px-)

## 📚 Estrutura técnica

- **HTML5**: Semântica semântica com semantic tags
- **CSS3**: Flexbox, Grid, variáveis CSS, animações suaves
- **JavaScript**: ES6+ com modules e boas práticas
- **LocalStorage**: Persistência total de dados
- **Intersection Observer API**: Animações e scrols suaves

## 🛠️ Como contribuir

1. Clone o repositório
2. Crie uma branch para suas melhorias
3. Siga as boas práticas de código (ESLint, Prettier)
4. Adicione documentação clara
5. Teste em diferentes dispositivos

## 📅 Atualizações recentes

- v1.2: Adicionado timer Pomodoro com presets (25/5/50 min)
- v1.1: Implementado checklist interativa com 110+ itens verificáveis
- v1.0: Versão inicial com progresso por fase e export/import

## 📌 Nota importante

Este é um projeto de aprendizado e estudo. O site está em desenvolvimento contínuo e recebe atualizações regulares conforme avançamos no roadmap.