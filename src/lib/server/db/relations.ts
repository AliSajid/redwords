import { relations } from 'drizzle-orm/relations';
import { wordLevel, redWord, redWordAudio, user, session, account, verification } from './schema';

export const redWordRelations = relations(redWord, ({ one, many }) => ({
  wordLevel: one(wordLevel, {
    fields: [redWord.levelId],
    references: [wordLevel.id],
  }),
  redWordAudios: many(redWordAudio),
}));

export const wordLevelRelations = relations(wordLevel, ({ many }) => ({
  redWords: many(redWord),
}));

export const redWordAudioRelations = relations(redWordAudio, ({ one }) => ({
  redWord: one(redWord, {
    fields: [redWordAudio.wordId],
    references: [redWord.id],
  }),
}));

export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, {
    fields: [session.userId],
    references: [user.id],
  }),
}));

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, {
    fields: [account.userId],
    references: [user.id],
  }),
}));

export const schema = {
  redWord,
  wordLevel,
  redWordAudio,
  user,
  session,
  account,
  verification,
  redWordRelations,
  wordLevelRelations,
  redWordAudioRelations,
  userRelations,
  sessionRelations,
  accountRelations,
};
