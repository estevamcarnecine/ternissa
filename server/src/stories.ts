// Short stories for the Daily Review: read a story (every line in English
// with its Portuguese below), then answer questions about it. All stories
// are original and happen around Ternissa University.
// Two of them are picked every day (see review.ts).
//
// Only data here. Story ids are not saved anywhere, so they may change.

import type { Term } from "./map";

// A question about a story, with the right answer and the wrong ones.
export interface StoryQuestion {
  en: string;
  pt: string;
  answer: Term;
  wrong: Term[];
}

export interface Story {
  id: string;
  title: Term;
  lines: Term[];
  questions: StoryQuestion[];
}

const t = (en: string, pt: string): Term => ({ en, pt });
const ask = (en: string, pt: string, answer: Term, wrong: Term[]): StoryQuestion => ({ en, pt, answer, wrong });

export const STORIES: readonly Story[] = [
  {
    id: "lost_key",
    title: t("The lost key", "A chave perdida"),
    lines: [
      t("Lia is a student at Ternissa University.", "Lia é aluna da Universidade Ternissa."),
      t("One morning, she couldn't find her room key.", "Uma manhã, ela não conseguia achar a chave do quarto."),
      t("She looked in her bag and under her bed.", "Ela procurou na bolsa e embaixo da cama."),
      t("Then she went to the cafeteria to ask for help.", "Depois ela foi ao refeitório pedir ajuda."),
      t("The cook smiled and gave her the key.", "O cozinheiro sorriu e entregou a chave para ela."),
      t("She had left it next to her coffee cup!", "Ela tinha deixado a chave ao lado da xícara de café!"),
    ],
    questions: [
      ask("What did Lia lose?", "O que a Lia perdeu?", t("her key", "a chave dela"), [t("her bag", "a bolsa dela"), t("her phone", "o celular dela")]),
      ask("Where did she go for help?", "Aonde ela foi pedir ajuda?", t("to the cafeteria", "ao refeitório"), [
        t("to the library", "à biblioteca"),
        t("to the garden", "ao jardim"),
      ]),
      ask("Where was the key?", "Onde estava a chave?", t("next to her cup", "ao lado da xícara"), [
        t("under her bed", "embaixo da cama"),
        t("in her bag", "na bolsa"),
      ]),
    ],
  },
  {
    id: "rainy_saturday",
    title: t("A rainy Saturday", "Um sábado chuvoso"),
    lines: [
      t("Teo wanted to play soccer with his friends on Saturday.", "Teo queria jogar futebol com os amigos no sábado."),
      t("But when he woke up, it was raining a lot.", "Mas quando ele acordou, estava chovendo muito."),
      t("He was sad, so his grandmother had an idea.", "Ele ficou triste, então a avó dele teve uma ideia."),
      t("They baked bread together all afternoon.", "Eles fizeram pão juntos a tarde toda."),
      t("The kitchen smelled wonderful.", "A cozinha ficou com um cheiro maravilhoso."),
      t("In the end, it was his best Saturday.", "No fim, foi o melhor sábado dele."),
    ],
    questions: [
      ask("What did Teo want to do?", "O que o Teo queria fazer?", t("play soccer", "jogar futebol"), [t("go swimming", "nadar"), t("read a book", "ler um livro")]),
      ask("Why couldn't he do it?", "Por que ele não pôde fazer isso?", t("It was raining.", "Estava chovendo."), [
        t("He was sick.", "Ele estava doente."),
        t("His friends were busy.", "Os amigos dele estavam ocupados."),
      ]),
      ask("What did he make with his grandmother?", "O que ele fez com a avó?", t("bread", "pão"), [t("a cake", "um bolo"), t("soup", "sopa")]),
    ],
  },
  {
    id: "new_student",
    title: t("The new student", "A aluna nova"),
    lines: [
      t("Mina arrived at the university from another country.", "Mina chegou à universidade vinda de outro país."),
      t("She didn't know anyone, and she was very shy.", "Ela não conhecia ninguém e era muito tímida."),
      t("On her first day, she ate lunch alone.", "No primeiro dia, ela almoçou sozinha."),
      t("The next day, a classmate sat next to her and said hello.", "No dia seguinte, um colega sentou ao lado dela e disse oi."),
      t("They talked about music for an hour.", "Eles conversaram sobre música por uma hora."),
      t("Now they are best friends.", "Agora eles são melhores amigos."),
    ],
    questions: [
      ask("How did Mina feel at first?", "Como a Mina se sentia no começo?", t("shy", "tímida"), [t("angry", "brava"), t("bored", "entediada")]),
      ask("Who sat next to her?", "Quem sentou ao lado dela?", t("a classmate", "um colega"), [t("a teacher", "um professor"), t("the cook", "o cozinheiro")]),
      ask("What did they talk about?", "Sobre o que eles conversaram?", t("music", "música"), [t("soccer", "futebol"), t("food", "comida")]),
    ],
  },
  {
    id: "night_bus",
    title: t("The night bus", "O ônibus da noite"),
    lines: [
      t("Davi took the last bus home after a long day.", "Davi pegou o último ônibus para casa depois de um longo dia."),
      t("He was so tired that he fell asleep.", "Ele estava tão cansado que pegou no sono."),
      t("When he woke up, he had missed his stop.", "Quando acordou, ele tinha perdido o ponto."),
      t("He had to walk back for thirty minutes.", "Ele teve que voltar andando por trinta minutos."),
      t("The night was quiet, and the sky was full of stars.", "A noite estava tranquila e o céu estava cheio de estrelas."),
      t("He was tired, but he smiled all the way home.", "Ele estava cansado, mas sorriu o caminho todo até em casa."),
    ],
    questions: [
      ask("Why did Davi fall asleep?", "Por que o Davi pegou no sono?", t("He was very tired.", "Ele estava muito cansado."), [
        t("The bus was quiet.", "O ônibus estava silencioso."),
        t("He was bored.", "Ele estava entediado."),
      ]),
      ask("What happened when he woke up?", "O que aconteceu quando ele acordou?", t("He had missed his stop.", "Ele tinha perdido o ponto."), [
        t("He was at home.", "Ele estava em casa."),
        t("The bus was broken.", "O ônibus estava quebrado."),
      ]),
      ask("What did he see in the sky?", "O que ele viu no céu?", t("stars", "estrelas"), [t("rain", "chuva"), t("a plane", "um avião")]),
    ],
  },
  {
    id: "interview",
    title: t("Rosa's interview", "A entrevista da Rosa"),
    lines: [
      t("Rosa had a job interview at a bookstore.", "Rosa tinha uma entrevista de emprego numa livraria."),
      t("She was nervous, so she practiced her answers the night before.", "Ela estava nervosa, então treinou as respostas na noite anterior."),
      t("On the day of the interview, she arrived early.", "No dia da entrevista, ela chegou cedo."),
      t("The manager asked her about her favorite books.", "A gerente perguntou sobre os livros favoritos dela."),
      t("Rosa talked about them happily, and she forgot to be nervous.", "Rosa falou deles com alegria e esqueceu de ficar nervosa."),
      t("A week later, she got the job.", "Uma semana depois, ela conseguiu o emprego."),
    ],
    questions: [
      ask("Where was the interview?", "Onde foi a entrevista?", t("at a bookstore", "numa livraria"), [t("at a bank", "num banco"), t("at a hotel", "num hotel")]),
      ask("What did Rosa do the night before?", "O que a Rosa fez na noite anterior?", t("She practiced her answers.", "Ela treinou as respostas."), [
        t("She went to a party.", "Ela foi a uma festa."),
        t("She slept early.", "Ela dormiu cedo."),
      ]),
      ask("Did she get the job?", "Ela conseguiu o emprego?", t("Yes, a week later.", "Sim, uma semana depois."), [
        t("No, she didn't.", "Não, ela não conseguiu."),
        t("Yes, the same day.", "Sim, no mesmo dia."),
      ]),
    ],
  },
  {
    id: "garden_concert",
    title: t("The garden concert", "O show no jardim"),
    lines: [
      t("The students planned a concert in the university garden.", "Os alunos planejaram um show no jardim da universidade."),
      t("They brought guitars, chairs and lights.", "Eles levaram violões, cadeiras e luzes."),
      t("Just before the first song, it started to rain.", "Logo antes da primeira música, começou a chover."),
      t("Everybody ran into the Entrance Hall.", "Todo mundo correu para o Hall de Entrada."),
      t("They played there, and the music sounded even better.", "Eles tocaram lá, e a música ficou ainda melhor."),
      t("It was a night nobody will forget.", "Foi uma noite que ninguém vai esquecer."),
    ],
    questions: [
      ask("Where did they plan the concert?", "Onde eles planejaram o show?", t("in the garden", "no jardim"), [
        t("in the library", "na biblioteca"),
        t("in the cafeteria", "no refeitório"),
      ]),
      ask("What happened before the first song?", "O que aconteceu antes da primeira música?", t("It started to rain.", "Começou a chover."), [
        t("The lights broke.", "As luzes quebraram."),
        t("Nobody came.", "Ninguém veio."),
      ]),
      ask("Where did they play in the end?", "Onde eles tocaram no fim?", t("in the Entrance Hall", "no Hall de Entrada"), [
        t("in the garden", "no jardim"),
        t("in the dormitory", "no dormitório"),
      ]),
    ],
  },
  {
    id: "old_radio",
    title: t("Grandpa's old radio", "O rádio antigo do vovô"),
    lines: [
      t("Nico found an old radio in his grandfather's closet.", "Nico achou um rádio antigo no armário do avô."),
      t("It was dusty, and it didn't work.", "Ele estava empoeirado e não funcionava."),
      t("His grandfather showed him how to fix it.", "O avô mostrou como consertar."),
      t("After two hours, they heard music for the first time.", "Depois de duas horas, eles ouviram música pela primeira vez."),
      t("It was a song from when his grandfather was young.", "Era uma música de quando o avô era jovem."),
      t("They listened to it together, and his grandfather sang every word.", "Eles ouviram juntos, e o avô cantou cada palavra."),
    ],
    questions: [
      ask("Where did Nico find the radio?", "Onde o Nico achou o rádio?", t("in a closet", "num armário"), [t("in a store", "numa loja"), t("in the garden", "no jardim")]),
      ask("What was wrong with the radio?", "Qual era o problema do rádio?", t("It didn't work.", "Não funcionava."), [
        t("It was too loud.", "Era alto demais."),
        t("It was new.", "Era novo."),
      ]),
      ask("Who sang every word?", "Quem cantou cada palavra?", t("his grandfather", "o avô dele"), [t("Nico", "o Nico"), t("his sister", "a irmã dele")]),
    ],
  },
  {
    id: "coast_trip",
    title: t("A trip to the coast", "Uma viagem para o litoral"),
    lines: [
      t("Three friends took a train to the beach.", "Três amigos pegaram um trem para a praia."),
      t("When they arrived, they saw that they had forgotten the sunscreen.", "Quando chegaram, perceberam que tinham esquecido o protetor solar."),
      t("They bought some at a small shop near the station.", "Eles compraram num mercadinho perto da estação."),
      t("They swam, ate fish and watched the sunset.", "Eles nadaram, comeram peixe e viram o pôr do sol."),
      t("On the train home, everybody fell asleep.", "No trem de volta, todo mundo pegou no sono."),
      t("They were tired, but very happy.", "Eles estavam cansados, mas muito felizes."),
    ],
    questions: [
      ask("How did they travel?", "Como eles viajaram?", t("by train", "de trem"), [t("by car", "de carro"), t("by plane", "de avião")]),
      ask("What had they forgotten?", "O que eles tinham esquecido?", t("the sunscreen", "o protetor solar"), [
        t("the tickets", "as passagens"),
        t("their towels", "as toalhas"),
      ]),
      ask("How did they feel at the end?", "Como eles se sentiam no fim?", t("tired but happy", "cansados, mas felizes"), [
        t("sad and angry", "tristes e bravos"),
        t("bored", "entediados"),
      ]),
    ],
  },
];
