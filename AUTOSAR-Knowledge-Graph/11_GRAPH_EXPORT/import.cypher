// Import nodes first. Place CSV files in Neo4j's configured import directory.
LOAD CSV WITH HEADERS FROM 'file:///nodes.csv' AS row
MERGE (node:Entity {id: row.`id:ID(Entity)`})
SET node.name = row.name,
    node.type = row.type,
    node.layer = row.layer,
    node.release = row.release,
    node.classification = row.classification,
    node.source = row.source;

CREATE INDEX entity_id IF NOT EXISTS FOR (node:Entity) ON (node.id);

LOAD CSV WITH HEADERS FROM 'file:///edges.csv' AS row
MATCH (source:Entity {id: row.`:START_ID(Entity)`})
MATCH (target:Entity {id: row.`:END_ID(Entity)`})
MERGE (source)-[relation:RELATES_TO {kind: row.`:TYPE`, label: row.label, profile: row.profile}]->(target)
SET relation.description = row.description,
    relation.evidence = row.evidence,
    relation.release = row.release;
