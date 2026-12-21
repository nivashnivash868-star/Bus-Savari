import {sqliteTable, text, integer, real,primaryKey} from 'drizzle-orm/sqlite-core'

export const tickets=sqliteTable('tickets',{
 owner:text('owner').notNull(),
 pnr:text('pnr').notNull(),
 document:text('document').notNull(),
 created:integer('created').notNull()
},t=>[primaryKey({columns:[t.owner,t.pnr]})])

// A single current fix replaces the previous one. Codes rotate at each start.
export const live=sqliteTable('live_driver',{
 owner:text('owner').primaryKey(),
 code:text('code').notNull().unique(),
 coach:text('coach').notNull(),
 route:integer('route').notNull(),
 latitude:real('latitude').notNull(),
 longitude:real('longitude').notNull(),
 accuracy:real('accuracy').notNull(),
 speed:real('speed'),
 observed:integer('observed').notNull(),
 updated:integer('updated').notNull()
})
