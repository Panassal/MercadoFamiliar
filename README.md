# MercadoFamiliar — Conectando o Campo à Cidade

Espaço digital voltado ao comércio de produtos originários da agricultura familiar e do artesanato regional, conectando o campo à cidade com cotação dinâmica de frete regional e pagamento via Pix.

## Funcionalidades
- **Carrinho Regional:** Exibição de produtos coloniais e artesanais com cálculo automático de subtotal e volumes.
- **Cotação Dinâmica de Frete:** Integração com API REST (`GET /api/frete/cotar`) suportando:
  - `RETIRADA_LOCAL` (custo zero, retirada direta com o produtor);
  - `ENTREGA_PROPRIA_LOJA` (frota própria do produtor com suporte a rota refrigerada);
  - `FRETEIRO_PARCEIRO` (transportadores autônomos filtrados por raio de atuação e transporte de perecíveis).
- **Resiliência Offline (Fallback Automático):** Caso o servidor backend local não esteja ativo, a aplicação alterna automaticamente para o modo de demonstração com cálculo estimado por CEP.
- **Checkout Pix Interativo:** Geração de QR Code, chave *Pix Copia e Cola*, soma total atualizada com o frete escolhido e comprovante de pedido confirmado.
- **Inspeção Técnica:** Gaveta expansível exibindo o payload JSON bruto retornado pela API.

## Tecnologias Utilizadas
- **Frontend:** HTML5 semântico, CSS3 (Grid/Flexbox responsivo), JavaScript ES6+ (Fetch API).
- **Integração Backend:** API REST Java / Spring Boot (`GET /api/frete/cotar`) + BrasilAPI (geocodificação de CEP).

## Como Executar Localmente
1. Clone este repositório:
   ```bash
git clone https://github.com/Panassal/MercadoFamiliar.git
   ```
2. Abra o arquivo `index.html` diretamente no navegador (ou utilize a extensão *Live Server* no VS Code).
3. *(Opcional)* Para testar com dados reais do banco, inicie a API Spring Boot na porta `8080` — o indicador superior mudará automaticamente para **Backend Spring Boot Online (8080)**.
