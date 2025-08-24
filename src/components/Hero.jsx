import React, { useCallback, useContext, useState } from "react";
import {
  Avatar,
  BlockStack,
  Button,
  Divider,
  DropZone,
  InlineStack,
  Popover,
  Spinner,
  Text,
} from "@shopify/polaris";
import { LogoutIcon } from "../assets/Icons";
import UserContext from "./contexts/UserContext";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  QueryClient,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

const Hero = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { user, setIsAuthenticated } = useContext(UserContext);

  const [active, setActive] = useState(false);
  const toggleActive = useCallback(() => setActive((active) => !active), []);
  const activator = (
    <button
      onClick={toggleActive}
      className="border p-2 rounded-full border-green-600 shadow-md hover:scale-110 cursor-pointer hover:bg-gray-200 duration-300"
    >
      <Avatar customer size="xl" name={user?.fullName} source={user?.photo} />
    </button>
  );

  const logOutHandler = useMutation({
    mutationFn: async () => {
      await axios.get(
        "http://localhost:2100/user/logout",

        { withCredentials: true }
      );
    },
    onSuccess: () => {
      toggleActive();
      setIsAuthenticated(false);
      queryClient.clear();
      navigate("/account");
    },
    onError: () => {
      toggleActive();
      setIsAuthenticated(false);
      queryClient.clear();
      navigate("/account");
    },
  });

  const [image, setImage] = useState(null);

  const photoSubmitMutation = useMutation({
    mutationFn: async () => {
      await axios.post(
        "http://localhost:2100/user/edit/photo",
        { userPhoto: image },

        {
          withCredentials: true,
        }
      );
    },
    onSuccess: () => {
      toggleActive();
      queryClient.invalidateQueries("user");
    },
    onError: () => {
      toggleActive();
    },
  });

  const handleDrop = useCallback((files, acceptedFiles) => {
    const file = acceptedFiles[0];
    const reader = new FileReader();
    reader.onloadend = () => {
      setImage(reader.result); // Base64 string
    };
    if (file) reader.readAsDataURL(file);
  }, []);

  return (
    <InlineStack align="center">
      <div className="relative w-full mb-2">
        <div>
          <Text as="h1" variant="heading2xl" alignment="center">
            <span className="text2xl text-black-600 font-semibold tracking-wide">
              🎉 <span className="font-light">Welcome, </span>
              {user.fullName}!
            </span>
          </Text>
        </div>
        <div className="absolute right-0 top-0">
          <Popover active={active} activator={activator} onClose={toggleActive}>
            <div className="p-1 flex flex-col gap-1">
              <div className=" flex flex-row gap-1">
                <div style={{ width: 40, height: 40 }}>
                  <DropZone
                    accept="image/*"
                    type="image"
                    onDrop={handleDrop}
                    allowMultiple={false}
                  >
                    {image ? (
                      <Avatar size="small" source={image} />
                    ) : (
                      <DropZone.FileUpload />
                    )}
                  </DropZone>
                </div>
                <Divider />
                <Button
                  loading={photoSubmitMutation.isPending}
                  onClick={() => {
                    photoSubmitMutation.mutate();
                  }}
                  icon={<LogoutIcon className="-rotate-90 " />}
                  variant="primary"
                ></Button>
              </div>
              <Button
                tone="critical"
                loading={logOutHandler.isPending}
                onClick={() => {
                  logOutHandler.mutate();
                }}
                icon={<LogoutIcon />}
                variant="tertiary"
              >
                Logout
              </Button>
            </div>
          </Popover>
        </div>
      </div>
      <BlockStack align="center" gap="300">
        <Text as="h1" variant="heading2xl" alignment="center">
          <span className="text-3xl text-blue-600 font-semibold tracking-wide">
            <span className="font-light">Budgeting is easy with </span>Budget
            Tracker.
          </span>
        </Text>
        <Text alignment="center" as="h1" variant="bodyLg">
          <span className="text-md font-normal">
            Take control of your finances
          </span>
        </Text>
      </BlockStack>
    </InlineStack>
  );
};

export default Hero;
