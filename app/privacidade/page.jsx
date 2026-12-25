export const metadata = {
  title: 'Política de Privacidade | Arcana',
  description: 'Como o Arcana coleta, usa, armazena e protege dados pessoais.',
}

const pageStyle = {
  maxWidth: 820,
  margin: '0 auto',
  padding: '48px 24px 72px',
  lineHeight: 1.7,
}

export default function PrivacidadePage() {
  return (
    <main style={pageStyle}>
      <h1>Política de Privacidade do Arcana</h1>
      <p><strong>Última atualização:</strong> 25 de dezembro de 2026.</p>

      <p>
        O Arcana é um serviço de tarô, astrologia, numerologia, oráculos e
        reflexão pessoal. Esta política explica quais dados são tratados quando
        você cria uma conta ou usa o serviço.
      </p>

      <h2>Dados que coletamos</h2>
      <ul>
        <li>
          <strong>Dados da conta:</strong> nome, endereço de e-mail e, quando
          você entra com o Google, as informações básicas de perfil que o
          Google disponibiliza para autenticação, como nome, e-mail e foto de
          perfil.
        </li>
        <li>
          <strong>Dados fornecidos por você:</strong> informações de perfil,
          data, hora e local de nascimento, perguntas, tiragens, mapas,
          leituras, persona simbólica, entradas do diário, reflexões diárias,
          resumo da persona e desafio de 30 dias que você decidir salvar.
          Quando você está logado, esses dados do diário e da persona ficam
          vinculados à sua conta; sem login, ficam somente no seu navegador.
        </li>
        <li>
          <strong>Dados técnicos essenciais:</strong> informações necessárias
          para manter sua sessão, proteger a conta e operar o serviço, como
          cookies de autenticação e registros técnicos de acesso e erro.
        </li>
      </ul>

      <h2>Como usamos os dados</h2>
      <p>
        Usamos os dados para autenticar sua conta, salvar e exibir seu perfil,
        suas leituras e seu diário simbólico, calcular mapas e conteúdos
        solicitados, gerar resumos e reflexões quando você pedir, manter a
        segurança do serviço, corrigir erros e responder a pedidos de suporte.
        Não vendemos dados pessoais e não usamos os dados recebidos do Google
        para publicidade.
      </p>

      <h2>Armazenamento e compartilhamento</h2>
      <p>
        O Arcana usa fornecedores de infraestrutura para hospedagem, banco de
        dados e autenticação, incluindo Vercel e Supabase. Esses fornecedores
        tratam dados apenas para viabilizar a operação do serviço. Também
        podemos divulgar informações quando isso for necessário para cumprir
        uma obrigação legal ou proteger direitos, segurança e integridade do
        serviço e de seus usuários.
      </p>

      <h2>Segurança e retenção</h2>
      <p>
        Aplicamos controles de acesso para que cada usuário acesse apenas os
        próprios dados. Mantemos as informações enquanto a conta estiver ativa
        ou pelo período necessário para cumprir obrigações legais, resolver
        disputas e proteger o serviço. Nenhum sistema é totalmente livre de
        riscos, mas buscamos reduzir acessos indevidos e vazamentos.
      </p>

      <h2>Seus direitos</h2>
      <p>
        Você pode solicitar acesso, correção, exportação ou exclusão dos seus
        dados pessoais, além de informações sobre o tratamento realizado. Para
        exercer esses direitos ou tirar dúvidas, escreva para{' '}
        <a href="mailto:jcmichelato8@gmail.com">jcmichelato8@gmail.com</a>.
      </p>

      <h2>Alterações</h2>
      <p>
        Podemos atualizar esta política para refletir mudanças no Arcana ou em
        requisitos legais. A versão vigente será sempre a publicada nesta
        página, com a data de atualização indicada acima.
      </p>
    </main>
  )
}
