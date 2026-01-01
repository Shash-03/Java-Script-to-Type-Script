"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.schema_1to1 = schema_1to1;
const providers_1 = require("../../_utils/providers");
function schema_1to1({ id, provider, referentialActionLineOutput, isSchemaUsingMap, }) {
    const { supportsRequired, referentialActionLine } = referentialActionLineOutput;
    if (isSchemaUsingMap) {
        return /* Prisma */ `
//
// 1:1 relation with @map/@@map
//
model UserOneToOne {
  id              ${id} ${provider !== providers_1.Providers.MONGODB ? `@map("id_AtMap")` : ''}
  profile         ProfileOneToOne? 
  profileOptional ProfileOptionalOneToOne?
  enabled         Boolean?                       @map("enabled_AtMap")

  @@map("UserOneToOne_AtAtMap")
}

model ProfileOneToOne {
  id              ${id} ${provider !== providers_1.Providers.MONGODB ? `@map("id_AtMap")` : ''}
  user            UserOneToOne      @relation(fields: [userId], references: [id] ${supportsRequired ? referentialActionLine : ''})
  userId          String            @unique      @map("userId_AtMap")
  enabled         Boolean?                       @map("enabled_AtMap")

  @@map("ProfileOneToOne_AtAtMap")
}

model ProfileOptionalOneToOne {
  id              ${id}
  user            UserOneToOne?     @relation(fields: [userId], references: [id] ${referentialActionLine})
  userId          String?           @unique     @map("userId_AtMap")
  enabled         Boolean?                      @map("enabled_AtMap") 

  @@map("ProfileOptionalOneToOne_AtAtMap")
}
`;
    }
    else {
        return /* Prisma */ `
//
// 1:1 relation
//
model UserOneToOne {
  id              ${id}
  profile         ProfileOneToOne?
  profileOptional ProfileOptionalOneToOne?
  enabled         Boolean?
}

model ProfileOneToOne {
  id              ${id}
  user            UserOneToOne      @relation(fields: [userId], references: [id] ${supportsRequired ? referentialActionLine : ''})
  userId          String            @unique
  enabled         Boolean?
}

model ProfileOptionalOneToOne {
  id              ${id}
  user            UserOneToOne?     @relation(fields: [userId], references: [id] ${referentialActionLine})
  userId          String?           @unique
  enabled         Boolean?
}
`;
    }
}
