export const metadata = {
  title: "Termos de Serviço | Arcana",
  description: "Regras de uso do Arcana.",
};

const pageStyle = {
  maxWidth: 820,
  margin: "0 auto",
  padding: "48px 24px 72px",
  lineHeight: 1.7,
} as const;

export default function TermosPage() {
  return (
    <main style={pageStyle}>
      <h1>Termos de Serviço do Arcana</h1>
      <p><strong>Última atualização:</strong> 23 de dezembro de 2026.</p>

      <p>
        Ao acessar ou usar o Arcana, você concorda com estes Termos. Se não
        concordar, não utilize o serviço.
      </p>

      <h2>O serviço</h2>
      <p>
        O Arcana oferece conteúdos e ferramentas de tarô, astrologia,
        numerologia, oráculos e reflexão pessoal. O conteúdo tem finalidade
        informativa, cultural e de entretenimento/autoconhecimento. Ele não
        substitui aconselhamento médico, psicológico, jurídico, financeiro ou
        de qualquer outro profissional qualificado, e não garante resultados
        ou acontecimentos futuros.
      </p>

      <h2>Sua conta</h2>
      <p>
        Você é responsável por manter a segurança da sua conta, pelas
        informações que fornece e pelas atividades realizadas nela. Avise-nos
        se suspeitar de acesso não autorizado.
      </p>

      <h2>Uso permitido</h2>
      <p>Você concorda em não:</p>
      <ul>
        <li>usar o Arcana para atividades ilegais ou prejudiciais a terceiros;</li>
        <li>tentar acessar contas, dados ou áreas restritas de outras pessoas;</li>
        <li>interferir na segurança, disponibilidade ou funcionamento do serviço;</li>
        <li>copiar, revender ou explorar comercialmente o serviço sem autorização.</li>
      </ul>

      <h2>Conteúdo e propriedade intelectual</h2>
      <p>
        O nome Arcana, a interface, os textos e demais elementos do serviço são
        protegidos pelos direitos aplicáveis. Você mantém os direitos sobre os
        dados e textos que inserir, concedendo apenas a permissão necessária
        para armazená-los e exibi-los para você dentro do serviço.
      </p>

      <h2>Disponibilidade e alterações</h2>
      <p>
        Podemos corrigir, alterar, suspender ou encerrar funcionalidades do
        Arcana, especialmente durante seu desenvolvimento. Também podemos
        atualizar estes Termos; a versão vigente ficará publicada nesta página.
      </p>

      <h2>Limitação de responsabilidade</h2>
      <p>
        O serviço é fornecido conforme disponível. Na medida permitida pela
        lei, não nos responsabilizamos por decisões tomadas exclusivamente com
        base em leituras, interpretações ou conteúdos gerados pelo Arcana, nem
        por indisponibilidades temporárias causadas por terceiros ou por
        fatores fora do nosso controle razoável.
      </p>

      <h2>Contato</h2>
      <p>
        Dúvidas sobre estes Termos podem ser enviadas para{" "}
        <a href="mailto:jcmichelato8@gmail.com">jcmichelato8@gmail.com</a>.
      </p>
    </main>
  );
}
