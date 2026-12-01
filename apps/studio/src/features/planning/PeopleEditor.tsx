import { Text, View } from "react-native";
import { randomUUID } from "expo-crypto";
import type { Person, Story } from "../../domain/models";
import { Button, Choice, Field, Notice } from "../../ui/components";
import { layout } from "../../ui/theme";

export function PeopleEditor({
  story,
  onChange,
  locked,
}: {
  story: Story;
  onChange(story: Story): void;
  locked: boolean;
}) {
  const people = story.people ?? [];
  const patch = (id: string, value: Partial<Person>) =>
    onChange({
      ...story,
      people: people.map((person) =>
        person.id === id ? { ...person, ...value } : person,
      ),
    });
  return (
    <View style={layout.stack}>
      <Text style={layout.heading}>My people, my places</Text>
      <Notice>
        Record names, relationships and reference permission notes. No photos or
        voices are uploaded here, and no likeness or voice is generated. Voice
        cloning needs separate permission in a future connected workflow.
      </Notice>
      <Field
        label="Characters & wardrobe"
        multiline
        editable={!locked}
        value={story.characters}
        maxLength={2000}
        onChangeText={(characters) => onChange({ ...story, characters })}
      />
      <Field
        label="Location"
        editable={!locked}
        value={story.location}
        maxLength={1000}
        onChangeText={(location) => onChange({ ...story, location })}
      />
      <Field
        label="Details to keep consistent"
        multiline
        editable={!locked}
        value={story.continuity}
        maxLength={3000}
        onChangeText={(continuity) => onChange({ ...story, continuity })}
      />
      {people.map((person) => (
        <View key={person.id} style={layout.card}>
          <Field
            label="Person name"
            editable={!locked}
            maxLength={120}
            value={person.name}
            onChangeText={(name) => patch(person.id, { name })}
          />
          <Field
            label="Relationship / role"
            editable={!locked}
            maxLength={200}
            value={person.relationship}
            onChangeText={(relationship) => patch(person.id, { relationship })}
          />
          <Field
            label="Clothes and appearance"
            editable={!locked}
            maxLength={500}
            value={person.wardrobe}
            onChangeText={(wardrobe) => patch(person.id, { wardrobe })}
          />
          <Field
            label="Pronunciation notes"
            editable={!locked}
            maxLength={500}
            value={person.pronunciation}
            onChangeText={(pronunciation) =>
              patch(person.id, { pronunciation })
            }
          />
          {locked ? (
            <Text style={layout.muted}>{person.permission}</Text>
          ) : (
            <Choice
              label="Reference permission"
              values={
                [
                  "Not recorded",
                  "Permission recorded",
                  "Fictional character",
                ] as const
              }
              value={person.permission}
              onChange={(permission) => patch(person.id, { permission })}
            />
          )}
          <Field
            label="Who gave permission, when, and for what use?"
            editable={!locked}
            multiline
            maxLength={1000}
            value={person.permissionNote}
            onChangeText={(permissionNote) =>
              patch(person.id, { permissionNote })
            }
          />
          <Button
            secondary
            disabled={locked}
            onPress={() =>
              onChange({
                ...story,
                people: people.filter((item) => item.id !== person.id),
              })
            }
          >
            Remove person
          </Button>
        </View>
      ))}
      <Button
        secondary
        disabled={locked || people.length >= 50}
        onPress={() =>
          onChange({
            ...story,
            people: [
              ...people,
              {
                id: randomUUID(),
                name: "",
                relationship: "",
                wardrobe: "",
                pronunciation: "",
                permission: "Not recorded",
                permissionNote: "",
              },
            ],
          })
        }
      >
        Add a person
      </Button>
    </View>
  );
}
